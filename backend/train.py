"""Run: python train.py  (trains, prints metrics, saves models/)."""
from app import model
from app.data import load_data

df, report = load_data()
print("Cleaning report:", report)
fitted, metrics = model.train(df)
model.save(fitted, metrics)
print(f"Train rows: {metrics['train_rows']}  Test rows: {metrics['test_rows']}")
for name, scores in metrics["models"].items():
    print(f"{name:28s} {scores}")
