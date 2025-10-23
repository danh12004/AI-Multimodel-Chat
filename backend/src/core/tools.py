from typing import List, Dict, Any
import json
from src.utils.data_analyzer import DataAnalyzer

def get_data_tools_definition(csv_content: str) -> List[Dict[str, Any]]:
    try:
        analyzer = DataAnalyzer(csv_content)
        data_schema = analyzer.get_schema_description()
    except Exception as e:
        data_schema = f"Error loading schema: {str(e)}" 

    return [
        {
            "type": "function",
            "function": {
                "name": "get_data_summary",
                "description": "Provides a comprehensive summary of the loaded CSV dataset (rows, columns, data types, and missing value counts). USE THIS FOR GENERAL ANALYSIS REQUESTS like 'Summarize the dataset' or 'Tóm tắt tập dữ liệu'.",
                "parameters": {"type": "object", "properties": {}, "required": []}
            }
        },
        {
            "type": "function",
            "function": {
                "name": "get_basic_stats",
                "description": f"Provides detailed statistical metrics (mean, min, max, std, quartiles) for all numeric columns. USE THIS for questions like 'Show basic stats' or 'Thống kê cơ bản'. Current schema: {data_schema}",
                "parameters": {"type": "object", "properties": {}, "required": []}
            }
        },
        {
            "type": "function",
            "function": {
                "name": "get_most_missing_values", 
                "description": "Identifies and reports the single column in the dataset that has the highest number of missing (null) values. USE THIS for questions like 'Which column has the most missing values?' or 'Cột nào thiếu dữ liệu nhiều nhất?'.",
                "parameters": {"type": "object", "properties": {}, "required": []}
            }
        },
        {
            "type": "function",
            "function": {
                "name": "get_histogram_summary", 
                "description": "Calculates and summarizes the frequency distribution (histogram) for a specific numeric column by dividing data into 10 bins. USE THIS for 'plot' or 'distribution' questions like 'Plot a histogram of price' or 'Vẽ biểu đồ phân phối giá'.",
                "parameters": {
                    "type": "object", 
                    "properties": {
                        "column": {
                            "type": "string",
                            "description": "The name of the specific numeric column to analyze. (Tên cột số cần phân tích)"
                        }
                    }, 
                    "required": ["column"]
                }
            }
        },
        {
            "type": "function",
            "function": {
                "name": "plot_histogram",
                "description": "Calculates and generates a base64 PNG image of the frequency distribution (histogram) for a specific numeric column. USE THIS for 'plot' or 'Vẽ biểu đồ' questions. The column MUST be numeric.",
                "parameters": {
                    "type": "object", 
                    "properties": {
                        "column": {
                            "type": "string",
                            "description": "The name of the specific numeric column to plot. (Tên cột số cần vẽ biểu đồ)"
                        }
                    }, 
                    "required": ["column"]
                }
            }
        }
    ]