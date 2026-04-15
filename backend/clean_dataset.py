import json

input_file = "dataset/devsec_dataset.jsonl"
output_file = "dataset/devsec_dataset_clean.jsonl"

with open(input_file, "r", encoding="utf-8", errors="ignore") as f:
    lines = f.readlines()

with open(output_file, "w", encoding="utf-8") as f:
    for i, line in enumerate(lines):
        line = line.strip()
        if not line:
            continue
        try:
            # Validate JSON
            obj = json.loads(line)
            f.write(json.dumps(obj) + "\n")
        except json.JSONDecodeError as e:
            print(f"Error on line {i+1}: {e}")

print("Cleaned dataset saved to devsec_dataset_clean.jsonl")
