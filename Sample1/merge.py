import pandas as pd
import glob
import os

folder = r"c:\work anti\sample1\샘플_사진들_영수증_엑셀파일\DemoExcel"
files = glob.glob(os.path.join(folder, "*.xlsx"))
files = [f for f in files if not os.path.basename(f).startswith("~")]

if not files:
    print("No excel files found.")
    exit(0)

dfs = []
for f in files:
    try:
        df = pd.read_excel(f)
        df['출처_파일명'] = os.path.basename(f)
        dfs.append(df)
        print(f"Loaded: {os.path.basename(f)}")
    except Exception as e:
        print(f"Error reading {f}: {e}")

if dfs:
    result = pd.concat(dfs, ignore_index=True)
    out_path = r"c:\work anti\sample1\비용처리_전체취합본.xlsx"
    result.to_excel(out_path, index=False)
    print(f"\nSuccessfully merged {len(dfs)} files -> {out_path}")
else:
    print("Failed to merge.")
