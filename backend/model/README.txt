
Place your trained ML model here.

If you have a scikit-learn model:
- Save as: model.pkl
Path: backend/model/model.pkl

The model should support:
- predict_proba(X) -> returns [prob_down, prob_up] or similar.

If model.pkl is not found, the backend will automatically use fallback rule-based signals.
