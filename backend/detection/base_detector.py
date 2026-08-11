from typing import Dict, Any, List, Tuple
from PIL import Image

class BaseDetector:
    """
    Abstract Interface for Anthropogenic Feature Detectors.
    """
    def predict(self, image: Image.Image, metadata: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Receives PIL RGB satellite image & spatial metadata.
        Returns list of detected features with pixel contours, class, and score.
        """
        raise NotImplementedError
