from deep_translator import GoogleTranslator
import logging

logger = logging.getLogger(__name__)

# Core dictionary of fallback translations for development or offline testing
FALLBACK_TRANSLATIONS = {
    "es": {
        "A happy golden retriever playing with a red ball in a sunny park.": "Un alegre golden retriever jugando con una pelota roja en un parque soleado.",
        "A fluffy tabby cat napping comfortably on a wooden windowsill.": "Un gato atigrado y esponjoso durmiendo cómodamente en el alféizar de una ventana de madera.",
        "A gourmet plate of fresh pasta topped with basil and parmesan cheese.": "Un plato gourmet de pasta fresca cubierta con albahaca y queso parmesano.",
        "A young professional smiling while working on a laptop in a cafe.": "Un joven profesional sonriendo mientras trabaja en una computadora portátil en una cafetería.",
        "A scenic view of snow-capped mountains reflecting in a clear alpine lake.": "Una vista pintoresca de montañas cubiertas de nieve que se reflejan en un lago alpino de aguas cristalinas."
    },
    "fr": {
        "A happy golden retriever playing with a red ball in a sunny park.": "Un golden retriever heureux jouant avec un ballon rouge dans un parc ensoleillé.",
        "A fluffy tabby cat napping comfortably on a wooden windowsill.": "Un chat tigré pelucheux faisant la sieste confortablement sur le rebord d'une fenêtre en bois.",
        "A gourmet plate of fresh pasta topped with basil and parmesan cheese.": "Une assiette gastronomique de pâtes fraîches garnies de basilic et de parmesan.",
        "A young professional smiling while working on a laptop in a cafe.": "Un jeune professionnel souriant tout en travaillant sur un ordinateur portable dans un café.",
        "A scenic view of snow-capped mountains reflecting in a clear alpine lake.": "Une vue panoramique sur des montagnes enneigées se reflétant dans un lac alpin limpide."
    },
    "de": {
        "A happy golden retriever playing with a red ball in a sunny park.": "Ein fröhlicher Golden Retriever, der mit einem roten Ball in einem sonnigen Park spielt.",
        "A fluffy tabby cat napping comfortably on a wooden windowsill.": "Eine flauschige getigerte Katze, die gemütlich auf einer hölzernen Fensterbank ein Nickerchen macht.",
        "A gourmet plate of fresh pasta topped with basil and parmesan cheese.": "Ein Gourmet-Teller mit frischer Pasta, garniert mit Basilikum und Parmesankäse.",
        "A young professional smiling while working on a laptop in a cafe.": "Ein junger Berufstätiger lächelt, während er in einem Café an einem Laptop arbeitet.",
        "A scenic view of snow-capped mountains reflecting in a clear alpine lake.": "Eine malerische Aussicht auf schneebedeckte Berge, die sich in einem klaren Alpensee spiegeln."
    },
    "zh-CN": {
        "A happy golden retriever playing with a red ball in a sunny park.": "一只快乐的金毛猎犬在阳光明媚 Park 里玩着红球。",
        "A fluffy tabby cat napping comfortably on a wooden windowsill.": "一只毛茸茸的斑猫在木制窗台上舒服地打盹。",
        "A gourmet plate of fresh pasta topped with basil and parmesan cheese.": "一盘配有罗勒和帕尔马干酪的新鲜意面美食。",
        "A young professional smiling while working on a laptop in a cafe.": "一位年轻的专业人士在咖啡馆里用笔记本电脑工作，面带微笑。",
        "A scenic view of snow-capped mountains reflecting in a clear alpine lake.": "白雪皑皑的山峰倒映在清澈的高山湖泊中的壮丽景色。"
    }
}

class TranslationService:
    @staticmethod
    def translate(text: str, target_lang: str) -> str:
        """Translate input text to target language."""
        # Clean language code
        target_lang = target_lang.lower().strip()
        if target_lang == "zh":
            target_lang = "zh-CN"
            
        try:
            translator = GoogleTranslator(source='auto', target=target_lang)
            translated = translator.translate(text)
            if translated:
                return translated
        except Exception as e:
            logger.warning(f"Translation failed via API: {e}. Attempting dictionary fallback...")
            
        # Try custom offline dictionary translation
        lang_dict = FALLBACK_TRANSLATIONS.get(target_lang, {})
        for orig, trans in lang_dict.items():
            if text.lower() in orig.lower() or orig.lower() in text.lower():
                return trans
                
        # Generic prefix fallback if dictionary doesn't match
        lang_names = {"es": "Traducción", "fr": "Traduction", "de": "Übersetzung", "it": "Traduzione", "zh-CN": "翻译", "hi": "अनुवाद"}
        prefix = lang_names.get(target_lang, "Translated")
        return f"[{prefix} ({target_lang})]: {text}"
