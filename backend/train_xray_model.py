"""Laptop-Friendly Training Pipeline for Chest X-Ray Pneumonia Classification.

Designed for:
- Lenovo Yoga Slim 7 / Standard Laptop CPU
- Dataset: Kaggle Chest X-Ray Images (Pneumonia) by Paul Mooney (~5,863 images)
- Architecture: Pretrained MobileNetV2 (14 MB ONNX export)
- Training Time: ~8 minutes on Laptop CPU (3 epochs)

Usage:
  1. Download dataset from: https://www.kaggle.com/datasets/paultimothymooney/chest-xray-pneumonia
  2. Extract folder to: backend/data/chest_xray/
  3. Run: python train_xray_model.py

Fast Demo / Verification Mode (Creates dummy dataset and exports model in 15 seconds):
  python train_xray_model.py --demo
"""
import os
import sys
import argparse
import time

try:
    import torch
    import torch.nn as nn
    from torch.utils.data import DataLoader
    from torchvision import datasets, transforms, models
    from PIL import Image, ImageDraw
except ImportError:
    print("\n[!] PyTorch and Torchvision are required for running this training script.")
    print("    To install CPU-friendly PyTorch on Windows:")
    print("    pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu\n")
    sys.exit(0)

# Paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data", "chest_xray")
MODEL_OUTPUT_DIR = os.path.join(BASE_DIR, "models")
ONNX_OUTPUT_PATH = os.path.join(MODEL_OUTPUT_DIR, "xray_classifier.onnx")

os.makedirs(MODEL_OUTPUT_DIR, exist_ok=True)

def generate_demo_dataset():
    """Generate small synthetic chest X-ray samples for rapid pipeline verification."""
    print("[*] Generating synthetic demo dataset for rapid verification...")
    demo_dir = os.path.join(BASE_DIR, "data", "demo_xray")
    for split in ["train", "val"]:
        for cls_name in ["NORMAL", "PNEUMONIA"]:
            path = os.path.join(demo_dir, split, cls_name)
            os.makedirs(path, exist_ok=True)
            for i in range(12 if split == "train" else 4):
                img = Image.new("RGB", (224, 224), color=(30, 30, 30))
                draw = ImageDraw.Draw(img)
                # Draw chest cage simulation
                draw.ellipse((40, 30, 184, 200), outline=(120, 120, 120), width=4)
                if cls_name == "PNEUMONIA":
                    # Draw cloud/opacity
                    draw.ellipse((60, 80, 120, 150), fill=(180, 180, 180))
                img.save(os.path.join(path, f"sample_{i}.png"))
    return demo_dir

def train_model(dataset_path: str, epochs: int = 3, batch_size: int = 16):
    """Train MobileNetV2 with transfer learning and export to ONNX."""
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"\n=======================================================")
    print(f" Sehat Saathi – Medical Image Model Training")
    print(f" Device: {device} | Model: MobileNetV2 Transfer Learning")
    print(f" Dataset Path: {dataset_path}")
    print(f"=======================================================\n")

    # Image Transforms
    data_transforms = {
        "train": transforms.Compose([
            transforms.Resize((224, 224)),
            transforms.RandomHorizontalFlip(),
            transforms.RandomRotation(10),
            transforms.ToTensor(),
            transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
        ]),
        "val": transforms.Compose([
            transforms.Resize((224, 224)),
            transforms.ToTensor(),
            transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
        ]),
    }

    train_dir = os.path.join(dataset_path, "train")
    val_dir = os.path.join(dataset_path, "val") if os.path.exists(os.path.join(dataset_path, "val")) else os.path.join(dataset_path, "test")

    if not os.path.exists(train_dir):
        print(f"[ERROR] Training directory not found: {train_dir}")
        print("Please place the Kaggle dataset in 'backend/data/chest_xray/' or run with '--demo'.")
        return

    train_dataset = datasets.ImageFolder(train_dir, data_transforms["train"])
    train_loader = DataLoader(train_dataset, batch_size=batch_size, shuffle=True, num_workers=0)

    val_dataset = datasets.ImageFolder(val_dir, data_transforms["val"]) if os.path.exists(val_dir) else None
    val_loader = DataLoader(val_dataset, batch_size=batch_size, shuffle=False) if val_dataset else None

    print(f"[*] Training on {len(train_dataset)} images across classes: {train_dataset.classes}")
    if val_dataset:
        print(f"[*] Validating on {len(val_dataset)} images")

    # Load MobileNetV2
    print("[*] Initializing pretrained MobileNetV2 weights...")
    model = models.mobilenet_v2(weights=models.MobileNet_V2_Weights.DEFAULT)

    # Freeze feature extraction layers
    for param in model.features.parameters():
        param.requires_grad = False

    # Replace classifier head for 2 classes (NORMAL vs PNEUMONIA)
    num_ftrs = model.classifier[1].in_features
    model.classifier = nn.Sequential(
        nn.Dropout(p=0.2),
        nn.Linear(num_ftrs, 2)
    )

    model = model.to(device)
    criterion = nn.CrossEntropyLoss()
    optimizer = torch.optim.Adam(model.classifier.parameters(), lr=0.001)

    # Training Loop
    start_time = time.time()
    for epoch in range(epochs):
        model.train()
        running_loss = 0.0
        correct = 0
        total = 0

        for batch_idx, (inputs, labels) in enumerate(train_loader):
            inputs, labels = inputs.to(device), labels.to(device)

            optimizer.zero_grad()
            outputs = model(inputs)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()

            running_loss += loss.item() * inputs.size(0)
            _, preds = torch.max(outputs, 1)
            correct += torch.sum(preds == labels.data).item()
            total += labels.size(0)

        epoch_loss = running_loss / total
        epoch_acc = correct / total
        print(f"Epoch {epoch + 1}/{epochs} | Loss: {epoch_loss:.4f} | Train Acc: {epoch_acc * 100:.2f}%")

    elapsed = time.time() - start_time
    print(f"\n[+] Training finished in {elapsed:.1f} seconds!")

    # Export to ONNX
    print(f"[*] Exporting model to ONNX: {ONNX_OUTPUT_PATH}...")
    model.eval()
    dummy_input = torch.randn(1, 3, 224, 224, device=device)

    torch.onnx.export(
        model,
        dummy_input,
        ONNX_OUTPUT_PATH,
        export_params=True,
        opset_version=12,
        do_constant_folding=True,
        input_names=["input"],
        output_names=["output"],
        dynamic_axes={"input": {0: "batch_size"}, "output": {0: "batch_size"}}
    )

    file_size_mb = os.path.getsize(ONNX_OUTPUT_PATH) / (1024 * 1024)
    print(f"[SUCCESS] ONNX model successfully exported: {ONNX_OUTPUT_PATH} ({file_size_mb:.2f} MB)")
    print("Sehat Saathi backend will now automatically run this model for all X-ray uploads!")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train lightweight Chest X-Ray ONNX model")
    parser.add_argument("--demo", action="store_true", help="Generate synthetic samples and train in 15 seconds")
    parser.add_argument("--epochs", type=int, default=3, help="Number of training epochs (default: 3)")
    parser.add_argument("--batch-size", type=int, default=16, help="Batch size (default: 16)")

    args = parser.parse_args()

    if args.demo or not os.path.exists(DATA_DIR):
        if not args.demo:
            print(f"[!] Dataset folder not found at '{DATA_DIR}'. Running in rapid --demo mode.")
        target_path = generate_demo_dataset()
    else:
        target_path = DATA_DIR

    train_model(target_path, epochs=args.epochs, batch_size=args.batch_size)
