import urllib.request
import os

screens = {
    "3f2a274c7c504131a6a4351a4c96fc49": ("CardioSense AI Landing Page", "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sX2E1YzUxNzBmNzdiZjRmZTc4MTdkZjAzMGM5ZmJkMDBhEgsSBxDjya6xkR8YAZIBJAoKcHJvamVjdF9pZBIWQhQxNTczMTEzODIxNjU0MTg3Nzc4MQ&filename=&opi=89354086"),
    "e7d533c001af4c3082360c1326f1f47c": ("Drug Analysis Input", "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sX2JkMDMxYjEzZjQ4MjQ3MGY4MTUxYTRlZWFiZmU3MTg5EgsSBxDjya6xkR8YAZIBJAoKcHJvamVjdF9pZBIWQhQxNTczMTEzODIxNjU0MTg3Nzc4MQ&filename=&opi=89354086"),
    "0503524f7c79451a9a5227204ccbf8c5": ("Toxicity Prediction Results", "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sXzUwMzNmMTk4ZGEyYzQyMWY4OWNjMWY4ZDgwMzU3MTZlEgsSBxDjya6xkR8YAZIBJAoKcHJvamVjdF9pZBIWQhQxNTczMTEzODIxNjU0MTg3Nzc4MQ&filename=&opi=89354086"),
    "d9223ee05f894fd08d9f8df363cc1c62": ("Model Performance Comparison", "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sXzhkNTVjYjc4NmRhMjRmOWM4NmQ1NTk0ZWM2MjUyMWY3EgsSBxDjya6xkR8YAZIBJAoKcHJvamVjdF9pZBIWQhQxNTczMTEzODIxNjU0MTg3Nzc4MQ&filename=&opi=89354086"),
    "f5620caa82d14079afefaea2f5b26c91": ("Data Balancing Visualization", "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sXzA3OWFhYzY0YjQ2YzQ1MjRiMWM3MzkxYTNlOGY3NzFhEgsSBxDjya6xkR8YAZIBJAoKcHJvamVjdF9pZBIWQhQxNTczMTEzODIxNjU0MTg3Nzc4MQ&filename=&opi=89354086"),
    "c904bbad08f3473b8686ed66d2725747": ("Batch Drug Screening", "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sXzc1ZjMyMjI4OTA4NDQ1ZWFiOTQ2ZWZlMDc3ZTYyY2IxEgsSBxDjya6xkR8YAZIBJAoKcHJvamVjdF9pZBIWQhQxNTczMTEzODIxNjU0MTg3Nzc4MQ&filename=&opi=89354086"),
    "bd45c704e05248f2bdf6d217fa346c37": ("3D Molecular Viewer", "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sXzMzODg0NTM3MGM1ZTQxMTRiNTU3NWY5MTFhZDgzZWVjEgsSBxDjya6xkR8YAZIBJAoKcHJvamVjdF9pZBIWQhQxNTczMTEzODIxNjU0MTg3Nzc4MQ&filename=&opi=89354086"),
    "bf461babeef7423d9cd74514c905d82c": ("Drug-Drug Interaction Checker", "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sX2ZkN2M3ZDFhOWY0OTQxMzJiMjE1NGY5Y2ExMDdhMWUwEgsSBxDjya6xkR8YAZIBJAoKcHJvamVjdF9pZBIWQhQxNTczMTEzODIxNjU0MTg3Nzc4MQ&filename=&opi=89354086"),
    "5f53deef3c1b4d9cb8f7c79e66eb7a13": ("Dataset Explorer", "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sX2ZkZGMwMTBhYmY4YjQzMmFiY2YzODE4YzE1ZDgzOGY1EgsSBxDjya6xkR8YAZIBJAoKcHJvamVjdF9pZBIWQhQxNTczMTEzODIxNjU0MTg3Nzc4MQ&filename=&opi=89354086"),
    "eba67ec817884b1bb157b0e3e90a52cc": ("About & Methodology", "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sXzE5YzQyYzNhZDUyMzRkNmE4ZTUwZDgzNzY2ZDgxMDY0EgsSBxDjya6xkR8YAZIBJAoKcHJvamVjdF9pZBIWQhQxNTczMTEzODIxNjU0MTg3Nzc4MQ&filename=&opi=89354086")
}

os.makedirs('stitch_screens', exist_ok=True)
for sid, (name, url) in screens.items():
    filename = f"stitch_screens/{sid}_{name.replace(' ', '_').replace('&', 'and')}.html"
    try:
        urllib.request.urlretrieve(url, filename)
        print(f"Downloaded {name} to {filename}")
    except Exception as e:
        print(f"Failed to download {name}: {e}")
