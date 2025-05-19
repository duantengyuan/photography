import os
from PIL import Image

# 参数配置
input_folder = 'images/works'    # 原图文件夹
output_folder = 'images/works'  # 压缩图输出文件夹
image_limit = 100
quality = 85  # 压缩质量（1-95），越低压缩越厉害

# 创建输出文件夹
os.makedirs(output_folder, exist_ok=True)

# 支持的图像格式
supported_extensions = ('.jpg', '.jpeg', '.png', '.bmp', '.webp')

# 获取前82张图片
image_files = [
    f for f in os.listdir(input_folder)
    if f.lower().endswith(supported_extensions)
][:image_limit]

print(f"共找到 {len(image_files)} 张图片，开始压缩...")

for idx, filename in enumerate(image_files, 1):
    input_path = os.path.join(input_folder, filename)
    output_path = os.path.join(output_folder, filename)

    try:
        with Image.open(input_path) as img:
            # 如果是 PNG 可以转成 RGB 再压 JPG 提高压缩率（可选）
            if img.mode in ("RGBA", "P"):
                img = img.convert("RGB")

            # 保存时压缩
            img.save(output_path, optimize=True, quality=quality)
            print(f"[{idx}/{len(image_files)}] 压缩完成: {filename}")
    except Exception as e:
        print(f"处理 {filename} 时出错: {e}")

print("✅ 全部压缩完成！输出目录：", output_folder)
