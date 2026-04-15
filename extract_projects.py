import json
from collections import defaultdict

dataset_path = 'd:/final project2.0 - Copy/devsec/backend/dataset/devsec_dataset.jsonl'
projects = []

try:
    with open(dataset_path, 'r') as f:
        for line in f:
            data = json.loads(line)
            instruction = data.get('instruction', '')
            if 'for a ' in instruction and ' project using ' in instruction:
                p_type = instruction.split('for a ')[1].split(' project using ')[0]
                rest = instruction.split(' project using ')[1]
                tech = rest.split(' for the ')[0]
                feature = rest.split(' for the ')[1].split(' feature.')[0]
                country = rest.split('complies with ')[1].split(' regulations.')[0]
                projects.append({
                    'type': p_type,
                    'tech': tech,
                    'feature': feature,
                    'country': country
                })

    unique_projects = defaultdict(list)
    for p in projects:
        key = (p['type'], p['tech'], p['feature'])
        unique_projects[key].append(p['country'])

    print(f"Total entries: {len(projects)}")
    print(f"Unique project configurations: {len(unique_projects)}")
    print("\n--- Project Configurations Found ---")
    for (ptype, tech, feature), countries in sorted(unique_projects.items()):
        print(f"- {ptype} | {tech} | {feature} (Countries: {', '.join(sorted(list(set(countries))))})")

except Exception as e:
    print(f"Error: {e}")
