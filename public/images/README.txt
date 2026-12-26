文章图片存放目录。

推荐做法：
1. 通用图片放在 public/images/ 下（文件名尽量用英文或数字，避免空格）；
2. 在 Markdown 中直接用 ![图片描述](images/xxx.jpg) 或 Obsidian 嵌入语法 ![[xxx.jpg]]（构建脚本会自动在 public/images 里查找同名文件并替换路径）；
3. 如果文章图片跟 md 放在同一个子文件夹里，也可以直接写相对路径 ./xxx.jpg，Astro 会自动打包处理。
