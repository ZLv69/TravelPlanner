import unittest

from trip.utils.providers.google import GoogleMapsProvider
from trip.utils.providers.osm import OpenStreetMapProvider


CHINESE_CATEGORIES = {
    "景点与户外",
    "休闲娱乐",
    "历史文化",
    "美食与饮品",
    "运动体验",
    "演出与活动",
    "购物",
    "住宿",
}


class ProviderCategoryTests(unittest.TestCase):
    def test_all_provider_categories_use_chinese_defaults(self):
        self.assertTrue(set(OpenStreetMapProvider.TYPES_MAPPER).issubset(CHINESE_CATEGORIES))
        self.assertTrue(set(GoogleMapsProvider.TYPES_MAPPER).issubset(CHINESE_CATEGORIES))

    def test_osm_xian_place_categories_are_chinese(self):
        provider = OpenStreetMapProvider()
        self.assertEqual(provider._categorize({"monument"}), "历史文化")
        self.assertEqual(provider._categorize({"restaurant"}), "美食与饮品")
        self.assertEqual(provider._categorize({"spa"}), "休闲娱乐")
        self.assertEqual(provider._categorize({"clothes"}), "购物")

    def test_google_xian_place_categories_are_chinese(self):
        provider = GoogleMapsProvider(api_key="test")
        self.assertEqual(provider._categorize({"historical_place"}), "历史文化")
        self.assertEqual(provider._categorize({"restaurant"}), "美食与饮品")
        self.assertEqual(provider._categorize({"hotel"}), "住宿")
        self.assertEqual(provider._categorize({"shopping_mall"}), "购物")


if __name__ == "__main__":
    unittest.main()
