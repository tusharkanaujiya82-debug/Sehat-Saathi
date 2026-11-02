import pytesseract
from PIL import Image, ImageDraw

pytesseract.pytesseract.tesseract_cmd = (
    r"C:\Program Files\Tesseract-OCR\tesseract.exe"
)

# Create a sample lab report image
image = Image.new("RGB", (800, 300), "white")
draw = ImageDraw.Draw(image)

draw.text((30, 30), "LABORATORY REPORT", fill="black")
draw.text((30, 90), "Hemoglobin: 13.5 g/dL", fill="black")
draw.text((30, 140), "WBC: 7500 cells/uL", fill="black")
draw.text((30, 190), "Platelets: 250000 cells/uL", fill="black")

# Extract text
text = pytesseract.image_to_string(image)

print("Extracted Report:")
print(text)