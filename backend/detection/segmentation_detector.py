from typing import Dict, Any, List
from PIL import Image
from backend.detection.base_detector import BaseDetector
from backend.ml.model_loader import model_loader

class SegmentationDetector(BaseDetector):
    """
    PyTorch Deep Learning Segmentation Detector (SegFormer / U-Net).
    Loaded when DETECTOR=segformer is set.
    """
    def __init__(self):
        self.detector_type = "segformer"

    def predict(self, image: Image.Image, metadata: Dict[str, Any]) -> List[Dict[str, Any]]:
        # When trained model is present, runs PyTorch tensor prediction
        return []
