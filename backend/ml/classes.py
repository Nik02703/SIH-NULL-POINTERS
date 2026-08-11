"""
Segmentation Classes for TerraScan AI Satellite Anthropogenic Activity Detection.
"""

DETECTION_CLASSES = {
    0: {
        "id": "background",
        "name": "Background / Natural Land",
        "category": "natural",
        "color": "#64748b",
        "is_anthropogenic": False
    },
    1: {
        "id": "building",
        "name": "Building / Built-Up Structure",
        "category": "anthropogenic",
        "color": "#ef4444", # Red
        "icon": "Building2",
        "is_anthropogenic": True
    },
    2: {
        "id": "road",
        "name": "Road / Transportation Network",
        "category": "anthropogenic",
        "color": "#3b82f6", # Blue
        "icon": "Navigation",
        "is_anthropogenic": True
    },
    3: {
        "id": "infrastructure",
        "name": "Large Infrastructure / Industrial",
        "category": "anthropogenic",
        "color": "#a855f7", # Purple
        "icon": "Factory",
        "is_anthropogenic": True
    },
    4: {
        "id": "construction",
        "name": "Construction / Developed Area",
        "category": "anthropogenic",
        "color": "#f59e0b", # Amber
        "icon": "HardHat",
        "is_anthropogenic": True
    },
    5: {
        "id": "vegetation",
        "name": "Vegetation / Forest",
        "category": "natural",
        "color": "#10b981", # Emerald
        "icon": "Trees",
        "is_anthropogenic": False
    },
    6: {
        "id": "water",
        "name": "Water Body / River / Basin",
        "category": "natural",
        "color": "#06b6d4", # Cyan
        "icon": "Waves",
        "is_anthropogenic": False
    }
}

ANTHROPOGENIC_CLASS_IDS = [1, 2, 3, 4]
