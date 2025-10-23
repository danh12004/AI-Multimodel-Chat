import pandas as pd
import io
import json
import matplotlib.pyplot as plt
import base64   
from io import BytesIO
from tabulate import tabulate
from typing import Dict, Any

class DataAnalyzer:
    """Service để xử lý và phân tích dữ liệu CSV thô bằng pandas."""

    def __init__(self, csv_content: str):
        try:
            self.df = pd.read_csv(io.StringIO(csv_content), header=0) 
        except pd.errors.ParserError as e:
            raise pd.errors.ParserError(f"Failed to parse CSV content: {e}")
        except Exception as e:
            raise Exception(f"An error occurred during DataFrame creation: {e}")
    
    def get_schema_description(self) -> str:
        info = {
            "columns": self.df.columns.tolist(),
            "data_types": self.df.dtypes.apply(lambda x: x.name).to_dict(),
            "non_null_counts": self.df.count().to_dict()
        }
        return json.dumps(info)

    def get_summary(self) -> str:
        df_schema = pd.DataFrame({
            'COLUMN': self.df.columns,
            'DATA TYPE': self.df.dtypes.apply(lambda x: x.name),
            'MISSING VALUES COUNT': self.df.isnull().sum()
        })
        
        markdown_table = tabulate(df_schema, headers='keys', tablefmt='pipe', showindex=False)
        
        summary_data = {
            "type": "markdown_table",
            "table": markdown_table,
            "rows": len(self.df),
            "columns": len(self.df.columns),
            "missing_cols": df_schema[df_schema['MISSING VALUES COUNT'] > 0]['COLUMN'].tolist()
        }
        return json.dumps(summary_data, indent=2)

    def get_basic_stats(self) -> str:
        numeric_df = self.df.select_dtypes(include=['number'])
        
        if numeric_df.empty:
            return json.dumps({"error": "No numeric columns found in the dataset."}, indent=2)
            
        stats_df = numeric_df.describe().transpose()
        stats_df = stats_df.reset_index().rename(columns={'index': 'STATISTIC'})
        
        markdown_table = tabulate(stats_df, headers='keys', tablefmt='pipe', showindex=False, floatfmt=".2f")
        
        return json.dumps({
            "type": "markdown_table",
            "table": markdown_table,
            "metric": "basic_stats"
        }, indent=2)

    def get_missing_values_report(self) -> str:
        missing_counts = self.df.isnull().sum()
        missing_report = missing_counts[missing_counts > 0].sort_values(ascending=False).to_dict()
        
        if not missing_report:
            return json.dumps({"message": "No missing values found in any column."}, indent=2)
        
        return "Columns with Missing Values:\n" + json.dumps(missing_report, indent=2)

    def get_most_missing_values(self) -> str:
        missing_counts = self.df.isnull().sum()
        if missing_counts.sum() == 0:
            return json.dumps({"message": "No missing values found."}, indent=2)
        
        most_missing_col = missing_counts.idxmax()
        count = missing_counts.max()
        
        report = {
            "most_missing_column": most_missing_col,
            "missing_count": int(count),
            "total_rows": len(self.df)
        }
        return json.dumps(report, indent=2)

    def get_histogram_summary(self, column: str) -> str:
        if column not in self.df.columns:
            return json.dumps({"error": f"Column '{column}' not found."}, indent=2)

        col_series = self.df[column]
        if not pd.api.types.is_numeric_dtype(col_series):
            return json.dumps({"error": f"Column '{column}' is not numeric and cannot be plotted as a histogram."}, indent=2)

        col_series = col_series.dropna()
        if col_series.empty:
            return json.dumps({"error": f"Column '{column}' is empty after dropping missing values."}, indent=2)

        try:
            hist, bin_edges = pd.cut(col_series, bins=10, include_lowest=True, retbins=True)
            counts = hist.value_counts().sort_index()
            
            summary_data = {
                "column": column,
                "range": f"[{col_series.min()} - {col_series.max()}]",
                "total_non_missing_count": int(len(col_series)),
                "distribution_bins": {}
            }
            
            for i in range(len(counts)):
                bin_label = f"({bin_edges[i]:.2f} to {bin_edges[i+1]:.2f}]"
                summary_data["distribution_bins"][bin_label] = int(counts.iloc[i])
                
            return json.dumps(summary_data, indent=2)
        except Exception as e:
            return json.dumps({"error": f"Failed to calculate histogram summary for '{column}': {str(e)}"}, indent=2)

    def get_histogram_image(self, column: str, user_lang: str) -> str:
        if column not in self.df.columns:
            return json.dumps({"error": f"Column '{column}' not found."}, indent=2)

        col_series = self.df[column]
        if not pd.api.types.is_numeric_dtype(col_series):
            return json.dumps({"error": f"Column '{column}' is not numeric and cannot be plotted as a histogram."}, indent=2)
            
        col_series = col_series.dropna()
        if col_series.empty:
            return json.dumps({"error": f"Column '{column}' is empty after dropping missing values."}, indent=2)
        
        caption_map = {
            "vi": f"Đây là biểu đồ phân phối tần suất (Histogram) của cột **{column}**.",
            "en": f"Here is the frequency distribution (Histogram) chart for the **{column}** column."
        }

        caption_text = caption_map.get(user_lang, caption_map["en"])
        
        if user_lang == "vi":
            plot_title = f'Phân phối của cột {column}'
            y_label = 'Tần suất'
        else:
            plot_title = f'Distribution of {column} column'
            y_label = 'Frequency'

        plt.figure(figsize=(6, 4))
        plt.hist(col_series, bins=10, edgecolor='black', color='#8B5CF6') 
        plt.title(plot_title, fontsize=14) 
        plt.xlabel(column, fontsize=12)
        plt.ylabel(y_label, fontsize=12) 
        plt.grid(axis='y', alpha=0.5)

        buf = BytesIO()
        plt.savefig(buf, format='png')
        plt.close() 
        
        image_base64 = base64.b64encode(buf.getvalue()).decode('utf-8')
        
        return json.dumps({
            "type": "image_base64",
            "data": image_base64,
            "caption": caption_text
        })