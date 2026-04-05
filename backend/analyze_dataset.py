import json

countries = set()
tech_stacks = set()

try:
    with open('d:/final project2.0 - Copy/devsec/backend/dataset/devsec_dataset.jsonl', 'r') as f:
        for line in f:
            data = json.loads(line)
            # Find the tech stack and country in the instruction
            instruction = data.get('instruction', '')
            # Extract country
            if 'complies with ' in instruction and ' regulations.' in instruction:
                country = instruction.split('complies with ')[1].split(' regulations.')[0]
                countries.add(country)
            
            # Extract tech stack
            if 'using ' in instruction and ' for the' in instruction:
                tech = instruction.split('using ')[1].split(' for the')[0]
                tech_stacks.add(tech)

    print("--- Countries ---")
    for c in sorted(list(countries)):
        print(c)
    print("--- Tech Stacks ---")
    for t in sorted(list(tech_stacks)):
        print(t)
except Exception as e:
    print(f"Error: {e}")
