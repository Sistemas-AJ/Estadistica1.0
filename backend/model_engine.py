import pandas as pd
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.discriminant_analysis import LinearDiscriminantAnalysis
from sklearn.model_selection import train_test_split
from sklearn.metrics import r2_score, accuracy_score, classification_report

# Detección automática de tipo de modelo y entrenamiento

def auto_model(df, target):
    y = df[target]
    X = df.drop(columns=[target])
    # Detectar tipo de variable dependiente
    if y.nunique() == 2:
        # Variable binaria: regresión logística
        model = LogisticRegression(max_iter=1000)
        tipo = 'logistica'
    elif y.dtype.kind in 'ifu' and y.nunique() > 10:
        # Variable numérica: regresión múltiple
        model = LinearRegression()
        tipo = 'lineal'
    else:
        # Variable categórica: análisis discriminante
        model = LinearDiscriminantAnalysis()
        tipo = 'discriminante'
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=42)
    model.fit(X_train, y_train)
    y_pred = model.predict(X_test)
    if tipo == 'lineal':
        score = r2_score(y_test, y_pred)
        interpret = f"R² del modelo: {score:.3f}. Las variables más influyentes son: {list(X.columns)}."
    else:
        score = accuracy_score(y_test, y_pred)
        interpret = classification_report(y_test, y_pred, output_dict=False)
    return {
        'tipo': tipo,
        'score': score,
        'interpretacion': interpret,
        'coeficientes': getattr(model, 'coef_', None),
        'clases': getattr(model, 'classes_', None),
        'columnas': list(X.columns)
    }
