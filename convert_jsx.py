import re
import os

screens = {
    "Landing": "stitch_screens/3f2a274c7c504131a6a4351a4c96fc49_CardioSense_AI_Landing_Page.html",
    "Predict": "stitch_screens/e7d533c001af4c3082360c1326f1f47c_Drug_Analysis_Input.html",
    "Results": "stitch_screens/0503524f7c79451a9a5227204ccbf8c5_Toxicity_Prediction_Results.html",
    "Performance": "stitch_screens/d9223ee05f894fd08d9f8df363cc1c62_Model_Performance_Comparison.html",
    "Smote": "stitch_screens/f5620caa82d14079afefaea2f5b26c91_Data_Balancing_Visualization.html",
    "Batch": "stitch_screens/c904bbad08f3473b8686ed66d2725747_Batch_Drug_Screening.html",
    "Viewer": "stitch_screens/bd45c704e05248f2bdf6d217fa346c37_3D_Molecular_Viewer.html",
    "Interaction": "stitch_screens/bf461babeef7423d9cd74514c905d82c_Drug-Drug_Interaction_Checker.html",
    "Dataset": "stitch_screens/5f53deef3c1b4d9cb8f7c79e66eb7a13_Dataset_Explorer.html",
    "About": "stitch_screens/eba67ec817884b1bb157b0e3e90a52cc_About_and_Methodology.html"
}

def clean_html_to_jsx(html):
    # Extract main content between <main...> and </main> if it exists, else body
    main_match = re.search(r'<main[^>]*>(.*?)</main>', html, re.DOTALL | re.IGNORECASE)
    if main_match:
        html = main_match.group(1)
    else:
        body_match = re.search(r'<body[^>]*>(.*?)</body>', html, re.DOTALL | re.IGNORECASE)
        if body_match:
            html = body_match.group(1)
    
    # Remove nav and footer entirely
    html = re.sub(r'<nav[^>]*>.*?</nav>', '', html, flags=re.DOTALL | re.IGNORECASE)
    html = re.sub(r'<footer[^>]*>.*?</footer>', '', html, flags=re.DOTALL | re.IGNORECASE)

    # Convert class to className
    html = re.sub(r'\bclass=', 'className=', html)
    # Convert for to htmlFor
    html = re.sub(r'\bfor=', 'htmlFor=', html)
    
    # Close self-closing tags (img, input, br, hr)
    html = re.sub(r'<img(.*?)(?<!/)>', r'<img\1 />', html)
    html = re.sub(r'<input(.*?)(?<!/)>', r'<input\1 />', html)
    html = re.sub(r'<br(.*?)(?<!/)>', r'<br\1 />', html)
    html = re.sub(r'<hr(.*?)(?<!/)>', r'<hr\1 />', html)

    # Convert some known inline styles
    html = html.replace('style="font-variation-settings: \'FILL\' 1;"', "style={{ fontVariationSettings: \"'FILL' 1\" }}")
    html = html.replace('style="width: 25%"', 'style={{ width: "25%" }}')
    html = html.replace('style="width: 50%"', 'style={{ width: "50%" }}')
    html = html.replace('style="width: 75%"', 'style={{ width: "75%" }}')
    html = html.replace('style="width: 100%"', 'style={{ width: "100%" }}')
    html = html.replace('style="width: 45%"', 'style={{ width: "45%" }}')
    html = html.replace('style="width: 82%"', 'style={{ width: "82%" }}')
    html = html.replace('style="width: 95%"', 'style={{ width: "95%" }}')
    html = html.replace('style="width: 15%"', 'style={{ width: "15%" }}')

    return html.strip()

os.makedirs('extracted_jsx', exist_ok=True)
for page, filepath in screens.items():
    if os.path.exists(filepath):
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
        jsx = clean_html_to_jsx(content)
        with open(f"extracted_jsx/{page}.jsx", 'w', encoding='utf-8') as f:
            f.write(jsx)
        print(f"Processed {page}")
    else:
        print(f"Missing {filepath}")
