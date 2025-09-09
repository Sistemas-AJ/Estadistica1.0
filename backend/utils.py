import pandas as pd

def detectar_tipo_variables(df):
    tipos = {}
    for col in df.columns:
        if pd.api.types.is_numeric_dtype(df[col]):
            tipos[col] = 'numérica'
        else:
            tipos[col] = 'categórica'
    return tipos
