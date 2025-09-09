import matplotlib.pyplot as plt
import seaborn as sns
import io
import base64

def plot_correlation_matrix(df):
    plt.figure(figsize=(8,6))
    corr = df.corr()
    sns.heatmap(corr, annot=True, cmap='coolwarm', fmt='.2f')
    buf = io.BytesIO()
    plt.tight_layout()
    plt.savefig(buf, format='png')
    plt.close()
    buf.seek(0)
    img_base64 = base64.b64encode(buf.read()).decode('utf-8')
    return img_base64

def plot_scatter(df, x, y):
    plt.figure(figsize=(6,4))
    sns.scatterplot(data=df, x=x, y=y)
    buf = io.BytesIO()
    plt.tight_layout()
    plt.savefig(buf, format='png')
    plt.close()
    buf.seek(0)
    img_base64 = base64.b64encode(buf.read()).decode('utf-8')
    return img_base64
