from main import generate, ProjectInput

try:
    data = ProjectInput(
        project_type="Web",
        tech_stack="React",
        feature="Login",
        country="USA"
    )
    result = generate(data)
    print("SUCCESS", result)
except Exception as e:
    import traceback
    traceback.print_exc()
