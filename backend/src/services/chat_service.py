import json
from openai import AsyncOpenAI 
from typing import List, Optional, Dict, Any
from src.models.schemas import Message 
from src.core.config import get_settings
from src.utils.data_analyzer import DataAnalyzer
from src.utils.formatters import process_final_output
from src.core.prompts import SYSTEM_PROMPT 
from src.core.tools import get_data_tools_definition 


def _convert_to_openai_format(history: List[Message], user_message: str, image_data: Optional[str]):
    openai_messages = []
    
    for msg in history:
        if hasattr(msg.content, 'text'): 
            content_text = msg.content.text
        else:
            content_text = msg.content
            
        openai_messages.append({"role": msg.role, "content": content_text})
    
    new_user_content = []
    
    new_user_content.append({"type": "text", "text": user_message})
    
    if image_data:
        mime_type = "image/png" if image_data.startswith("data:image/png") else "image/jpeg"
        
        image_url = image_data
        if not image_data.startswith("data:"):
             image_url = f"data:{mime_type};base64,{image_data}"
        
        
        new_user_content.append({
            "type": "image_url",
            "image_url": {
                "url": image_url
            }
        })
    
    openai_messages.append({"role": "user", "content": new_user_content})
    
    return openai_messages


class ChatService:
    
    def __init__(self):
        settings = get_settings()
        self.client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
        self.model_name = settings.MODEL_NAME
        self.max_tokens = settings.MAX_TOKENS
    
    
    def call_data_tool(self, tool_name: str, csv_content: str, tool_args: Optional[Dict[str, Any]] = None, user_lang: str = "en"):
        try:
            analyzer = DataAnalyzer(csv_content) 
            
            if tool_name == "get_data_summary":
                return analyzer.get_summary()
            elif tool_name == "get_basic_stats":
                return analyzer.get_basic_stats()
            elif tool_name == "get_missing_values_report":
                return analyzer.get_missing_values_report()
            elif tool_name == "get_most_missing_values":
                return analyzer.get_most_missing_values()
            elif tool_name == "get_histogram_summary":
                column = tool_args.get("column") if tool_args else None
                if not column:
                    return json.dumps({"error": "Missing required argument 'column' for get_histogram_summary."})
                
                try:
                    return analyzer.get_histogram_summary(column)
                except Exception as e:
                    return json.dumps({"error": f"Failed to execute histogram summary for column '{column}': {str(e)}"})
            elif tool_name == "plot_histogram":
                column = tool_args.get("column") if tool_args else None
                if not column:
                    return json.dumps({"error": "Missing required argument 'column' for plot_histogram."})
                
                try:
                    analyzer = DataAnalyzer(csv_content) 
                    return analyzer.get_histogram_image(column, user_lang)
                except Exception as e:
                    return json.dumps({"error": f"Failed to execute histogram plotting for column '{column}': {str(e)}"})
            
            return json.dumps({"error": f"Tool '{tool_name}' not implemented or arguments invalid."})
            
        except Exception as e:
            if 'ParserError' in str(e):
                 return json.dumps({"error": f"Data Parsing Error: Failed to load CSV data. Details: {str(e)}"})
            return json.dumps({"error": f"An unexpected error occurred during data analysis in tool '{tool_name}': {str(e)}"})


    async def get_chat_response(
        self, 
        user_message: str, 
        conversation_history: List[Message],
        image_data: Optional[str] = None,
        csv_content: Optional[str] = None
    ) -> str:
        try:
            messages = [{"role": "system", "content": SYSTEM_PROMPT}] + _convert_to_openai_format(
                conversation_history, user_message, image_data
            )
            
            tools = []
            if csv_content:
                tools = get_data_tools_definition(csv_content)
                
            user_lang = "en"
            vietnamese_keywords = ['tóm tắt', 'vẽ biểu đồ', 'thống kê', 'dữ liệu', 'tiếng việt']
            if user_message and any(keyword in user_message.lower() for keyword in vietnamese_keywords):
                user_lang = "vi"

            response = await self.client.chat.completions.create(
                model=self.model_name,
                messages=messages,
                tools=tools
            )
            
            
            first_choice = response.choices[0].message
            
            if first_choice.tool_calls and csv_content:
                tool_call = first_choice.tool_calls[0]
                tool_name = tool_call.function.name
                
                try:
                    tool_args = json.loads(tool_call.function.arguments)
                except json.JSONDecodeError:
                    tool_args = {}
                
                tool_output = self.call_data_tool(
                    tool_name=tool_name, 
                    csv_content=csv_content,
                    tool_args=tool_args,
                    user_lang=user_lang
                )
                
                if tool_name == "plot_histogram":
                    try:
                        output_data = json.loads(tool_output)
                        if output_data.get("type") == "image_base64":
                            return tool_output 
                    except json.JSONDecodeError:
                        pass

                messages.append(first_choice)
                messages.append({
                    "tool_call_id": tool_call.id,
                    "role": "tool",
                    "name": tool_name,
                    "content": tool_output
                })
                
                final_response = await self.client.chat.completions.create(
                    model=self.model_name,
                    messages=messages,
                )
                
                final_response_text = final_response.choices[0].message.content
                if final_response_text:
                    try:
                        data_to_process = json.loads(final_response_text)
                        
                        if data_to_process.get("type") == "markdown_table" or data_to_process.get("error"):
                            final_response_text = process_final_output(final_response_text, user_lang)
                    except json.JSONDecodeError:
                        pass
                return final_response_text
            
            return first_choice.content
            
        except Exception as e:
            raise Exception(f"Error getting chat response from OpenAI: {str(e)}")
    
    def validate_conversation_history(
        self, 
        history: List[Message]
    ) -> bool:
        if not history:
            return True 

        if history[0].role != "user":
            return False

        for i in range(len(history)):
            current_role = history[i].role
            expected_role = "user" if i % 2 == 0 else "assistant"
            
            if current_role != expected_role:
                return False
                
        if len(history) % 2 != 0:
            return False 
            
        return True