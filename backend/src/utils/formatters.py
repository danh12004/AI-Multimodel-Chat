import json

def process_final_output(text: str, user_lang: str) -> str:
    """
    Xử lý phản hồi JSON thô từ công cụ (tool) thành định dạng thân thiện với người dùng
    với phần đầu (intro) và chân trang (footer) được bản địa hóa.
    """
    
    try:
        data = json.loads(text)
    except json.JSONDecodeError:
        return text 

    if data.get("type") == "markdown_table":
        lang_map = {
            "vi": {
                "summary_intro": "Dưới đây là tóm tắt thông tin về bộ dữ liệu:",
                "stats_intro": "Dưới đây là các thống kê cơ bản cho các cột số:",
                "missing": "Cột có dữ liệu thiếu:",
                "footer_summary": "Tập dữ liệu có tổng cộng {rows} hàng và {cols} cột. Các cột có giá trị thiếu là: {missing_cols_list}.",
                "footer_stats": "Các thống kê trên giúp bạn hiểu về xu hướng, độ phân tán và phạm vi dữ liệu số trong tập dữ liệu."
            },
            "en": {
                "summary_intro": "Here is the data summary:",
                "stats_intro": "Here are the basic statistics for the numeric columns:",
                "missing": "Columns with missing data:",
                "footer_summary": "The dataset contains {rows} rows and {cols} columns. Missing values were found in: {missing_cols_list}.",
                "footer_stats": "These statistics summarize the range, distribution, and spread of numeric columns in your dataset."
            }
        }

        lang = 'en' if user_lang.lower().startswith('e') else 'vi'
        strings = lang_map[lang]
        footer_text = ""

        if data.get("metric") == "basic_stats":
            intro_text = strings['stats_intro']
            markdown_table = data.get("table", "Không có bảng thống kê.")
            footer_text = strings['footer_stats']  
        else:
            intro_text = strings['summary_intro']
            markdown_table = data.get("table", "Không có bảng tóm tắt.")
            missing_list = data.get("missing_cols", [])
            missing_cols_list = ", ".join(f"`{col}`" for col in missing_list)
            footer_text = strings['footer_summary'].format(
                rows=data.get('rows', 'N/A'),
                cols=data.get('columns', 'N/A'),
                missing_cols_list=missing_cols_list if missing_list else strings['missing'] + " None"
            )

        return json.dumps({
            "type": "final_text_output",
            "intro": intro_text,
            "table_markdown": markdown_table,
            "footer": footer_text
        })

    elif data.get("error"):
        return text 

    else:
        return text