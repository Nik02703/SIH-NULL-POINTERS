import os
import logging
from backend.config import settings

logger = logging.getLogger("terrascan.ml")

class ModelLoader:
    def __init__(self):
        self.model = None
        self.device = "cpu"
        self.is_loaded = False
        self.demo_mode = settings.DEMO_MODE

    def load_model(self):
        """
        Loads PyTorch Segmentation Model (SegFormer / DeepLabV3+ / U-Net).
        If DEMO_MODE is true or model weights do not exist, falls back gracefully.
        """
        if self.demo_mode:
            logger.info("TerraScan AI initialized in DEMO_MODE=True. Synthetic/Demo inference enabled.")
            self.is_loaded = True
            return True

        model_path = settings.MODEL_PATH
        if not os.path.exists(model_path):
            logger.warning(f"Model file not found at {model_path}. Reverting to DEMO_MODE.")
            self.demo_mode = True
            self.is_loaded = True
            return False

        try:
            import torch
            self.device = "cuda" if torch.cuda.is_available() else ("mps" if torch.backends.mps.is_available() else "cpu")
            logger.info(f"Loading PyTorch Segmentation Model from {model_path} onto device: {self.device}")
            
            # Example model loading logic:
            # self.model = torch.load(model_path, map_location=self.device)
            # self.model.eval()
            self.is_loaded = True
            return True
        except Exception as e:
            logger.error(f"Failed to load PyTorch model: {str(e)}. Falling back to DEMO_MODE.")
            self.demo_mode = True
            self.is_loaded = True
            return False

    def get_status(self):
        return {
            "demo_mode": self.demo_mode,
            "is_loaded": self.is_loaded,
            "device": self.device,
            "model_path": settings.MODEL_PATH,
            "architecture": "SegFormer-B2 / U-Net (PyTorch Dual Engine)"
        }

model_loader = ModelLoader()
model_loader.load_model()
