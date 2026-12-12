"""Original Spanish-basics catalog used by the idempotent seeder."""

from collections.abc import Callable
from typing import Any

from app.core.constants import DEFAULT_LESSON_XP_REWARD

COURSE_CODE = "spanish-basics"
DEFAULT_USERNAME = "demo_learner"

COURSE: dict[str, Any] = {
    "code": COURSE_CODE,
    "title": "Spanish",
    "description": "Learn everyday Spanish through short, original lessons.",
    "source_language": "English",
    "target_language": "Spanish",
    "is_active": True,
}

UNITS: list[dict[str, Any]] = [
    {
        "code": "unit-1",
        "title": "Unit 1",
        "description": "Foundations",
        "theme_color": "#58CC02",
        "order_index": 1,
    },
    {
        "code": "unit-2",
        "title": "Unit 2",
        "description": "Daily life",
        "theme_color": "#1CB0F6",
        "order_index": 2,
    },
    {
        "code": "unit-3",
        "title": "Unit 3",
        "description": "Around town",
        "theme_color": "#FF9600",
        "order_index": 3,
    },
]


def _choice(choice_id: str, text: str) -> dict[str, str]:
    """Build one multiple-choice option."""
    return {"id": choice_id, "text": text}


def multiple_choice(
    code: str,
    prompt: str,
    question_text: str,
    choices: list[tuple[str, str]],
    correct_id: str,
    explanation: str,
) -> dict[str, Any]:
    """Build a `multiple_choice` exercise payload."""
    return {
        "code": code,
        "exercise_type": "multiple_choice",
        "prompt": prompt,
        "instruction": "Choose the correct translation",
        "explanation": explanation,
        "content_json": {"question_text": question_text},
        "options_json": {"choices": [_choice(choice_id, text) for choice_id, text in choices]},
        "correct_answer_json": {"choice_id": correct_id},
    }


def translate(
    code: str,
    prompt: str,
    source_sentence: str,
    accepted_tokens: list[str],
    word_bank: list[str],
    explanation: str,
) -> dict[str, Any]:
    """Build a `translate` word-bank exercise payload."""
    return {
        "code": code,
        "exercise_type": "translate",
        "prompt": prompt,
        "instruction": "Write this in Spanish",
        "explanation": explanation,
        "content_json": {
            "source_sentence": source_sentence,
            "source_language": "English",
            "target_language": "Spanish",
        },
        "options_json": {"word_bank": word_bank},
        "correct_answer_json": {"accepted_tokens": [accepted_tokens]},
    }


def match_pairs(
    code: str,
    prompt: str,
    hint: str,
    pairs: list[tuple[str, str, str, str]],
    explanation: str,
) -> dict[str, Any]:
    """Build a `match_pairs` exercise from `(left_id, left_text, right_id, right_text)` rows.

    Right items are stored in reverse order so the board is pre-shuffled.
    """
    left_items = [{"id": left_id, "text": left_text} for left_id, left_text, _, _ in pairs]
    right_items = [
        {"id": right_id, "text": right_text} for _, _, right_id, right_text in reversed(pairs)
    ]
    return {
        "code": code,
        "exercise_type": "match_pairs",
        "prompt": prompt,
        "instruction": "Tap the matching pairs",
        "explanation": explanation,
        "content_json": {"instruction_hint": hint},
        "options_json": {"left_items": left_items, "right_items": right_items},
        "correct_answer_json": {"pairs": {left_id: right_id for left_id, _, right_id, _ in pairs}},
    }


def fill_blank(
    code: str,
    prompt: str,
    sentence_before: str,
    sentence_after: str,
    translation_hint: str,
    choices: list[str],
    answer: str,
    explanation: str,
) -> dict[str, Any]:
    """Build a `fill_blank` exercise payload."""
    return {
        "code": code,
        "exercise_type": "fill_blank",
        "prompt": prompt,
        "instruction": "Fill in the blank",
        "explanation": explanation,
        "content_json": {
            "sentence_before": sentence_before,
            "sentence_after": sentence_after,
            "translation_hint": translation_hint,
        },
        "options_json": {"choices": choices},
        "correct_answer_json": {"answer": answer},
    }


def type_answer(
    code: str,
    prompt: str,
    source_sentence: str,
    placeholder: str,
    accepted_answers: list[str],
    explanation: str,
) -> dict[str, Any]:
    """Build a `type_answer` exercise payload."""
    return {
        "code": code,
        "exercise_type": "type_answer",
        "prompt": prompt,
        "instruction": "Type the Spanish translation",
        "explanation": explanation,
        "content_json": {"source_sentence": source_sentence, "placeholder": placeholder},
        "options_json": None,
        "correct_answer_json": {"accepted_answers": accepted_answers},
    }


def _five(
    lesson_code: str,
    multiple_choice_payload: dict[str, Any],
    translate_payload: dict[str, Any],
    match_payload: dict[str, Any],
    fill_payload: dict[str, Any],
    type_payload: dict[str, Any],
) -> list[dict[str, Any]]:
    """Stamp lesson-scoped codes onto the five §7 exercise types.

    Args:
        lesson_code: Stable lesson slug used as the exercise-code prefix.
        multiple_choice_payload: Built `multiple_choice` exercise.
        translate_payload: Built `translate` exercise.
        match_payload: Built `match_pairs` exercise.
        fill_payload: Built `fill_blank` exercise.
        type_payload: Built `type_answer` exercise.

    Returns:
        Ordered exercises `ex-1` through `ex-5`.
    """
    payloads = [
        multiple_choice_payload,
        translate_payload,
        match_payload,
        fill_payload,
        type_payload,
    ]
    for index, payload in enumerate(payloads, start=1):
        payload["code"] = f"{lesson_code}-ex-{index}"
    return payloads


def _greetings_1() -> list[dict[str, Any]]:
    """Hello and good-morning greetings for the first Greetings lesson."""
    return _five(
        "greetings-1",
        multiple_choice(
            "greetings-1-ex-1",
            "Hello",
            "Hello",
            [("a", "Hola"), ("b", "Adiós"), ("c", "Gracias"), ("d", "Por favor")],
            "a",
            "Hola means hello.",
        ),
        translate(
            "greetings-1-ex-2",
            "Good morning",
            "Good morning",
            ["Buenos", "días"],
            ["Buenos", "días", "noches", "Hola", "gracias"],
            "Buenos días is the morning greeting.",
        ),
        match_pairs(
            "greetings-1-ex-3",
            "Match the greetings",
            "Match each English greeting to Spanish.",
            [
                ("l1", "hello", "r1", "hola"),
                ("l2", "good morning", "r2", "buenos días"),
                ("l3", "goodbye", "r3", "adiós"),
                ("l4", "thanks", "r4", "gracias"),
            ],
            "These are core greeting words.",
        ),
        fill_blank(
            "greetings-1-ex-4",
            "Complete the morning greeting",
            "Buenos ",
            ".",
            "Good morning.",
            ["días", "noches", "tardes", "hola"],
            "días",
            "The missing word is días.",
        ),
        type_answer(
            "greetings-1-ex-5",
            "Type the night greeting",
            "Good night",
            "Type in Spanish",
            ["buenas noches"],
            "Buenas noches means good night.",
        ),
    )


def _greetings_2() -> list[dict[str, Any]]:
    """Goodbye and good-night practice for the second Greetings lesson."""
    return _five(
        "greetings-2",
        multiple_choice(
            "greetings-2-ex-1",
            "Goodbye",
            "Goodbye",
            [("a", "Adiós"), ("b", "Hola"), ("c", "Buenos días"), ("d", "Mucho gusto")],
            "a",
            "Adiós means goodbye.",
        ),
        translate(
            "greetings-2-ex-2",
            "Good night",
            "Good night",
            ["Buenas", "noches"],
            ["Buenas", "noches", "días", "Hola", "adiós"],
            "Buenas noches is the evening farewell.",
        ),
        match_pairs(
            "greetings-2-ex-3",
            "Match farewells",
            "Match each English phrase to Spanish.",
            [
                ("l1", "good night", "r1", "buenas noches"),
                ("l2", "goodbye", "r2", "adiós"),
                ("l3", "see you later", "r3", "hasta luego"),
                ("l4", "hello", "r4", "hola"),
            ],
            "These phrases close a conversation.",
        ),
        fill_blank(
            "greetings-2-ex-4",
            "Complete the night greeting",
            "Buenas ",
            ".",
            "Good night.",
            ["noches", "días", "tardes", "hola"],
            "noches",
            "The missing word is noches.",
        ),
        type_answer(
            "greetings-2-ex-5",
            "Type goodbye",
            "Goodbye",
            "Type in Spanish",
            ["adiós", "adios"],
            "Adiós means goodbye.",
        ),
    )


def _greetings_3() -> list[dict[str, Any]]:
    """Nice-to-meet-you introductions for the third Greetings lesson."""
    return _five(
        "greetings-3",
        multiple_choice(
            "greetings-3-ex-1",
            "Nice to meet you",
            "Nice to meet you",
            [("a", "Mucho gusto"), ("b", "Adiós"), ("c", "Buenas noches"), ("d", "Por favor")],
            "a",
            "Mucho gusto means nice to meet you.",
        ),
        translate(
            "greetings-3-ex-2",
            "Nice to meet you",
            "Nice to meet you",
            ["Mucho", "gusto"],
            ["Mucho", "gusto", "Hola", "adiós", "gracias"],
            "Mucho gusto is the usual first introduction.",
        ),
        match_pairs(
            "greetings-3-ex-3",
            "Match introduction phrases",
            "Match each English phrase to Spanish.",
            [
                ("l1", "nice to meet you", "r1", "mucho gusto"),
                ("l2", "hello", "r2", "hola"),
                ("l3", "good morning", "r3", "buenos días"),
                ("l4", "good night", "r4", "buenas noches"),
            ],
            "Use these phrases when you meet someone.",
        ),
        fill_blank(
            "greetings-3-ex-4",
            "Complete the introduction",
            "Mucho ",
            ".",
            "Nice to meet you.",
            ["gusto", "gracias", "días", "noches"],
            "gusto",
            "The missing word is gusto.",
        ),
        type_answer(
            "greetings-3-ex-5",
            "Type the introduction",
            "Nice to meet you",
            "Type in Spanish",
            ["mucho gusto"],
            "Mucho gusto means nice to meet you.",
        ),
    )


def _food_1() -> list[dict[str, Any]]:
    """Coffee, water, and café ordering for the first Food lesson."""
    return _five(
        "food-1",
        multiple_choice(
            "food-1-ex-1",
            "Coffee",
            "Coffee",
            [("a", "Café"), ("b", "Agua"), ("c", "Pan"), ("d", "Manzana")],
            "a",
            "Café means coffee.",
        ),
        translate(
            "food-1-ex-2",
            "I want a coffee, please",
            "I want a coffee, please",
            ["Quiero", "un", "café", "por", "favor"],
            ["Quiero", "un", "café", "por", "favor", "agua", "pan", "gracias"],
            "Quiero un café, por favor orders coffee politely.",
        ),
        match_pairs(
            "food-1-ex-3",
            "Match café drinks",
            "Match each English item to Spanish.",
            [
                ("l1", "coffee", "r1", "café"),
                ("l2", "water", "r2", "agua"),
                ("l3", "please", "r3", "por favor"),
                ("l4", "I want", "r4", "quiero"),
            ],
            "These words appear when ordering at a café.",
        ),
        fill_blank(
            "food-1-ex-4",
            "Complete the café order",
            "Quiero un ",
            ", por favor.",
            "I want a coffee, please.",
            ["café", "agua", "pan", "hola"],
            "café",
            "The missing word is café.",
        ),
        type_answer(
            "food-1-ex-5",
            "Type the drink",
            "Water",
            "Type in Spanish",
            ["agua"],
            "Agua means water.",
        ),
    )


def _food_2() -> list[dict[str, Any]]:
    """Bread and apple vocabulary for the second Food lesson."""
    return _five(
        "food-2",
        multiple_choice(
            "food-2-ex-1",
            "Bread",
            "Bread",
            [("a", "Pan"), ("b", "Café"), ("c", "Agua"), ("d", "Manzana")],
            "a",
            "Pan means bread.",
        ),
        translate(
            "food-2-ex-2",
            "The apple",
            "The apple",
            ["La", "manzana"],
            ["La", "manzana", "el", "pan", "café", "agua"],
            "La manzana means the apple.",
        ),
        match_pairs(
            "food-2-ex-3",
            "Match menu foods",
            "Match each English food to Spanish.",
            [
                ("l1", "bread", "r1", "pan"),
                ("l2", "apple", "r2", "manzana"),
                ("l3", "coffee", "r3", "café"),
                ("l4", "water", "r4", "agua"),
            ],
            "These are simple café menu items.",
        ),
        fill_blank(
            "food-2-ex-4",
            "Complete the apple phrase",
            "Una ",
            ".",
            "An apple.",
            ["manzana", "pan", "café", "agua"],
            "manzana",
            "The missing word is manzana.",
        ),
        type_answer(
            "food-2-ex-5",
            "Type the food",
            "Bread",
            "Type in Spanish",
            ["pan"],
            "Pan means bread.",
        ),
    )


def _family_1() -> list[dict[str, Any]]:
    """Mother, father, and my family for the first Family lesson."""
    return _five(
        "family-1",
        multiple_choice(
            "family-1-ex-1",
            "Mother",
            "Mother",
            [("a", "Madre"), ("b", "Padre"), ("c", "Hermano"), ("d", "Hermana")],
            "a",
            "Madre means mother.",
        ),
        translate(
            "family-1-ex-2",
            "My family",
            "My family",
            ["Mi", "familia"],
            ["Mi", "familia", "madre", "padre", "hermano"],
            "Mi familia means my family.",
        ),
        match_pairs(
            "family-1-ex-3",
            "Match family members",
            "Match each English relative to Spanish.",
            [
                ("l1", "mother", "r1", "madre"),
                ("l2", "father", "r2", "padre"),
                ("l3", "brother", "r3", "hermano"),
                ("l4", "sister", "r4", "hermana"),
            ],
            "These are close family words.",
        ),
        fill_blank(
            "family-1-ex-4",
            "Complete my family",
            "Mi ",
            ".",
            "My family.",
            ["familia", "madre", "padre", "café"],
            "familia",
            "The missing word is familia.",
        ),
        type_answer(
            "family-1-ex-5",
            "Type the relative",
            "Father",
            "Type in Spanish",
            ["padre"],
            "Padre means father.",
        ),
    )


def _family_2() -> list[dict[str, Any]]:
    """Brother and sister at home for the second Family lesson."""
    return _five(
        "family-2",
        multiple_choice(
            "family-2-ex-1",
            "Brother",
            "Brother",
            [("a", "Hermano"), ("b", "Hermana"), ("c", "Madre"), ("d", "Padre")],
            "a",
            "Hermano means brother.",
        ),
        translate(
            "family-2-ex-2",
            "My sister",
            "My sister",
            ["Mi", "hermana"],
            ["Mi", "hermana", "hermano", "casa", "familia"],
            "Mi hermana means my sister.",
        ),
        match_pairs(
            "family-2-ex-3",
            "Match home words",
            "Match each English word to Spanish.",
            [
                ("l1", "house", "r1", "casa"),
                ("l2", "sister", "r2", "hermana"),
                ("l3", "brother", "r3", "hermano"),
                ("l4", "family", "r4", "familia"),
            ],
            "These words describe people at home.",
        ),
        fill_blank(
            "family-2-ex-4",
            "Complete my brother",
            "Mi ",
            ".",
            "My brother.",
            ["hermano", "hermana", "madre", "casa"],
            "hermano",
            "The missing word is hermano.",
        ),
        type_answer(
            "family-2-ex-5",
            "Type the relative",
            "Sister",
            "Type in Spanish",
            ["hermana"],
            "Hermana means sister.",
        ),
    )


def _family_3() -> list[dict[str, Any]]:
    """Parents together for the third Family lesson."""
    return _five(
        "family-3",
        multiple_choice(
            "family-3-ex-1",
            "Father",
            "Father",
            [("a", "Padre"), ("b", "Madre"), ("c", "Hermano"), ("d", "Familia")],
            "a",
            "Padre means father.",
        ),
        translate(
            "family-3-ex-2",
            "My mother and my father",
            "My mother and my father",
            ["Mi", "madre", "y", "mi", "padre"],
            ["Mi", "madre", "y", "mi", "padre", "hermana", "familia"],
            "Mi madre y mi padre names both parents.",
        ),
        match_pairs(
            "family-3-ex-3",
            "Match family together",
            "Match each English word to Spanish.",
            [
                ("l1", "together", "r1", "juntos"),
                ("l2", "family", "r2", "familia"),
                ("l3", "mother", "r3", "madre"),
                ("l4", "father", "r4", "padre"),
            ],
            "Use juntos when the family is together.",
        ),
        fill_blank(
            "family-3-ex-4",
            "Complete the parents phrase",
            "Mi padre y mi ",
            ".",
            "My father and my mother.",
            ["madre", "hermano", "casa", "café"],
            "madre",
            "The missing word is madre.",
        ),
        type_answer(
            "family-3-ex-5",
            "Type my family",
            "My family",
            "Type in Spanish",
            ["mi familia"],
            "Mi familia means my family.",
        ),
    )


def _travel_1() -> list[dict[str, Any]]:
    """Train and station vocabulary for the first Travel lesson."""
    return _five(
        "travel-1",
        multiple_choice(
            "travel-1-ex-1",
            "Train",
            "Train",
            [("a", "Tren"), ("b", "Estación"), ("c", "Boleto"), ("d", "Pasaporte")],
            "a",
            "Tren means train.",
        ),
        translate(
            "travel-1-ex-2",
            "The station",
            "The station",
            ["La", "estación"],
            ["La", "estación", "el", "tren", "boleto", "aeropuerto"],
            "La estación means the station.",
        ),
        match_pairs(
            "travel-1-ex-3",
            "Match station words",
            "Match each English travel word to Spanish.",
            [
                ("l1", "train", "r1", "tren"),
                ("l2", "station", "r2", "estación"),
                ("l3", "ticket", "r3", "boleto"),
                ("l4", "passport", "r4", "pasaporte"),
            ],
            "These words help you find the train.",
        ),
        fill_blank(
            "travel-1-ex-4",
            "Complete the station phrase",
            "La ",
            ".",
            "The station.",
            ["estación", "tren", "boleto", "calle"],
            "estación",
            "The missing word is estación.",
        ),
        type_answer(
            "travel-1-ex-5",
            "Type the vehicle",
            "Train",
            "Type in Spanish",
            ["tren"],
            "Tren means train.",
        ),
    )


def _travel_2() -> list[dict[str, Any]]:
    """Ticket, passport, and airport words for the second Travel lesson."""
    return _five(
        "travel-2",
        multiple_choice(
            "travel-2-ex-1",
            "Ticket",
            "Ticket",
            [("a", "Boleto"), ("b", "Tren"), ("c", "Pasaporte"), ("d", "Aeropuerto")],
            "a",
            "Boleto means ticket.",
        ),
        translate(
            "travel-2-ex-2",
            "My passport",
            "My passport",
            ["Mi", "pasaporte"],
            ["Mi", "pasaporte", "boleto", "aeropuerto", "estación"],
            "Mi pasaporte means my passport.",
        ),
        match_pairs(
            "travel-2-ex-3",
            "Match airport words",
            "Match each English travel word to Spanish.",
            [
                ("l1", "ticket", "r1", "boleto"),
                ("l2", "passport", "r2", "pasaporte"),
                ("l3", "airport", "r3", "aeropuerto"),
                ("l4", "train", "r4", "tren"),
            ],
            "These words are useful at the airport.",
        ),
        fill_blank(
            "travel-2-ex-4",
            "Complete the airport phrase",
            "El ",
            ".",
            "The airport.",
            ["aeropuerto", "boleto", "tren", "museo"],
            "aeropuerto",
            "The missing word is aeropuerto.",
        ),
        type_answer(
            "travel-2-ex-5",
            "Type the document",
            "Passport",
            "Type in Spanish",
            ["pasaporte"],
            "Pasaporte means passport.",
        ),
    )


def _shopping_1() -> list[dict[str, Any]]:
    """How-much questions for the first Shopping lesson."""
    return _five(
        "shopping-1",
        multiple_choice(
            "shopping-1-ex-1",
            "How much?",
            "How much?",
            [("a", "¿Cuánto cuesta?"), ("b", "La tienda"), ("c", "Dinero"), ("d", "Camisa")],
            "a",
            "¿Cuánto cuesta? asks how much something costs.",
        ),
        translate(
            "shopping-1-ex-2",
            "How much is this?",
            "How much is this?",
            ["Cuánto", "cuesta", "esto"],
            ["Cuánto", "cuesta", "esto", "tienda", "dinero", "camisa"],
            "Cuánto cuesta esto asks the price.",
        ),
        match_pairs(
            "shopping-1-ex-3",
            "Match shopping words",
            "Match each English shopping word to Spanish.",
            [
                ("l1", "how much", "r1", "cuánto"),
                ("l2", "store", "r2", "tienda"),
                ("l3", "shirt", "r3", "camisa"),
                ("l4", "money", "r4", "dinero"),
            ],
            "These words appear in a shop.",
        ),
        fill_blank(
            "shopping-1-ex-4",
            "Complete the price question",
            "¿",
            " cuesta?",
            "How much does it cost?",
            ["Cuánto", "Dónde", "Quién", "Cuándo"],
            "Cuánto",
            "The missing word is Cuánto.",
        ),
        type_answer(
            "shopping-1-ex-5",
            "Type how much",
            "How much",
            "Type in Spanish",
            ["cuánto", "cuanto"],
            "Cuánto means how much.",
        ),
    )


def _shopping_2() -> list[dict[str, Any]]:
    """This-one and shirt choices for the second Shopping lesson."""
    return _five(
        "shopping-2",
        multiple_choice(
            "shopping-2-ex-1",
            "This one",
            "This one",
            [("a", "Este"), ("b", "Tienda"), ("c", "Dinero"), ("d", "Cuánto")],
            "a",
            "Este can mean this one.",
        ),
        translate(
            "shopping-2-ex-2",
            "This shirt",
            "This shirt",
            ["Esta", "camisa"],
            ["Esta", "camisa", "este", "tienda", "dinero"],
            "Esta camisa means this shirt.",
        ),
        match_pairs(
            "shopping-2-ex-3",
            "Match shop items",
            "Match each English shopping word to Spanish.",
            [
                ("l1", "this one", "r1", "este"),
                ("l2", "shirt", "r2", "camisa"),
                ("l3", "store", "r3", "tienda"),
                ("l4", "money", "r4", "dinero"),
            ],
            "Point to this shirt in the store.",
        ),
        fill_blank(
            "shopping-2-ex-4",
            "Complete this shirt",
            "Esta ",
            ".",
            "This shirt.",
            ["camisa", "tienda", "dinero", "estación"],
            "camisa",
            "The missing word is camisa.",
        ),
        type_answer(
            "shopping-2-ex-5",
            "Type the place",
            "The store",
            "Type in Spanish",
            ["la tienda", "tienda"],
            "La tienda means the store.",
        ),
    )


def _places_1() -> list[dict[str, Any]]:
    """Park vocabulary for the first Places lesson."""
    return _five(
        "places-1",
        multiple_choice(
            "places-1-ex-1",
            "Park",
            "Park",
            [("a", "Parque"), ("b", "Museo"), ("c", "Biblioteca"), ("d", "Calle")],
            "a",
            "Parque means park.",
        ),
        translate(
            "places-1-ex-2",
            "The park",
            "The park",
            ["El", "parque"],
            ["El", "parque", "museo", "calle", "cerca"],
            "El parque means the park.",
        ),
        match_pairs(
            "places-1-ex-3",
            "Match town places",
            "Match each English place to Spanish.",
            [
                ("l1", "park", "r1", "parque"),
                ("l2", "museum", "r2", "museo"),
                ("l3", "library", "r3", "biblioteca"),
                ("l4", "street", "r4", "calle"),
            ],
            "These are common places in town.",
        ),
        fill_blank(
            "places-1-ex-4",
            "Complete the park phrase",
            "El ",
            ".",
            "The park.",
            ["parque", "museo", "calle", "tren"],
            "parque",
            "The missing word is parque.",
        ),
        type_answer(
            "places-1-ex-5",
            "Type the place",
            "Park",
            "Type in Spanish",
            ["parque"],
            "Parque means park.",
        ),
    )


def _places_2() -> list[dict[str, Any]]:
    """Museum and library vocabulary for the second Places lesson."""
    return _five(
        "places-2",
        multiple_choice(
            "places-2-ex-1",
            "Museum",
            "Museum",
            [("a", "Museo"), ("b", "Parque"), ("c", "Biblioteca"), ("d", "Calle")],
            "a",
            "Museo means museum.",
        ),
        translate(
            "places-2-ex-2",
            "The museum",
            "The museum",
            ["El", "museo"],
            ["El", "museo", "parque", "biblioteca", "calle"],
            "El museo means the museum.",
        ),
        match_pairs(
            "places-2-ex-3",
            "Match indoor places",
            "Match each English place to Spanish.",
            [
                ("l1", "museum", "r1", "museo"),
                ("l2", "library", "r2", "biblioteca"),
                ("l3", "park", "r3", "parque"),
                ("l4", "street", "r4", "calle"),
            ],
            "The museum and library are indoor places.",
        ),
        fill_blank(
            "places-2-ex-4",
            "Complete the museum phrase",
            "El ",
            ".",
            "The museum.",
            ["museo", "parque", "calle", "tienda"],
            "museo",
            "The missing word is museo.",
        ),
        type_answer(
            "places-2-ex-5",
            "Type the place",
            "Library",
            "Type in Spanish",
            ["biblioteca"],
            "Biblioteca means library.",
        ),
    )


def _places_3() -> list[dict[str, Any]]:
    """Nearby and street vocabulary for the third Places lesson."""
    return _five(
        "places-3",
        multiple_choice(
            "places-3-ex-1",
            "Nearby",
            "Nearby",
            [("a", "Cerca"), ("b", "Calle"), ("c", "Parque"), ("d", "Museo")],
            "a",
            "Cerca means nearby.",
        ),
        translate(
            "places-3-ex-2",
            "The library is nearby",
            "The library is nearby",
            ["La", "biblioteca", "está", "cerca"],
            ["La", "biblioteca", "está", "cerca", "calle", "museo"],
            "La biblioteca está cerca means the library is nearby.",
        ),
        match_pairs(
            "places-3-ex-3",
            "Match nearby words",
            "Match each English word to Spanish.",
            [
                ("l1", "nearby", "r1", "cerca"),
                ("l2", "street", "r2", "calle"),
                ("l3", "library", "r3", "biblioteca"),
                ("l4", "park", "r4", "parque"),
            ],
            "Use cerca when a place is nearby.",
        ),
        fill_blank(
            "places-3-ex-4",
            "Complete nearby",
            "Está ",
            ".",
            "It is nearby.",
            ["cerca", "calle", "parque", "museo"],
            "cerca",
            "The missing word is cerca.",
        ),
        type_answer(
            "places-3-ex-5",
            "Type the place",
            "The street",
            "Type in Spanish",
            ["la calle", "calle"],
            "La calle means the street.",
        ),
    )


def _questions_1() -> list[dict[str, Any]]:
    """Where questions for the first Questions lesson."""
    return _five(
        "questions-1",
        multiple_choice(
            "questions-1-ex-1",
            "Where?",
            "Where?",
            [("a", "¿Dónde?"), ("b", "¿Quién?"), ("c", "¿Cuándo?"), ("d", "¿Cómo estás?")],
            "a",
            "¿Dónde? asks where.",
        ),
        translate(
            "questions-1-ex-2",
            "Where is it?",
            "Where is it?",
            ["Dónde", "está"],
            ["Dónde", "está", "quién", "cuándo", "hora"],
            "Dónde está asks where something is.",
        ),
        match_pairs(
            "questions-1-ex-3",
            "Match question words",
            "Match each English question word to Spanish.",
            [
                ("l1", "where", "r1", "dónde"),
                ("l2", "who", "r2", "quién"),
                ("l3", "when", "r3", "cuándo"),
                ("l4", "what time", "r4", "qué hora"),
            ],
            "These question words start simple questions.",
        ),
        fill_blank(
            "questions-1-ex-4",
            "Complete where is it",
            "¿",
            " está?",
            "Where is it?",
            ["Dónde", "Quién", "Cuándo", "Cómo"],
            "Dónde",
            "The missing word is Dónde.",
        ),
        type_answer(
            "questions-1-ex-5",
            "Type where",
            "Where",
            "Type in Spanish",
            ["dónde", "donde"],
            "Dónde means where.",
        ),
    )


def _questions_2() -> list[dict[str, Any]]:
    """What-time and how-are-you questions for the second Questions lesson."""
    return _five(
        "questions-2",
        multiple_choice(
            "questions-2-ex-1",
            "What time?",
            "What time?",
            [("a", "¿Qué hora?"), ("b", "¿Dónde?"), ("c", "¿Quién?"), ("d", "¿Cuándo?")],
            "a",
            "¿Qué hora? asks what time.",
        ),
        translate(
            "questions-2-ex-2",
            "How are you?",
            "How are you?",
            ["Cómo", "estás"],
            ["Cómo", "estás", "dónde", "hora", "quién"],
            "Cómo estás asks how someone is.",
        ),
        match_pairs(
            "questions-2-ex-3",
            "Match time and greeting questions",
            "Match each English phrase to Spanish.",
            [
                ("l1", "what time", "r1", "qué hora"),
                ("l2", "how are you", "r2", "cómo estás"),
                ("l3", "who", "r3", "quién"),
                ("l4", "when", "r4", "cuándo"),
            ],
            "These questions check time and how someone feels.",
        ),
        fill_blank(
            "questions-2-ex-4",
            "Complete what time is it",
            "¿",
            " hora es?",
            "What time is it?",
            ["Qué", "Dónde", "Quién", "Cómo"],
            "Qué",
            "The missing word is Qué.",
        ),
        type_answer(
            "questions-2-ex-5",
            "Type how are you",
            "How are you",
            "Type in Spanish",
            ["cómo estás", "como estas"],
            "Cómo estás means how are you.",
        ),
    )


LESSON_EXERCISE_BUILDERS: dict[str, Callable[[], list[dict[str, Any]]]] = {
    "greetings-1": _greetings_1,
    "greetings-2": _greetings_2,
    "greetings-3": _greetings_3,
    "food-1": _food_1,
    "food-2": _food_2,
    "family-1": _family_1,
    "family-2": _family_2,
    "family-3": _family_3,
    "travel-1": _travel_1,
    "travel-2": _travel_2,
    "shopping-1": _shopping_1,
    "shopping-2": _shopping_2,
    "places-1": _places_1,
    "places-2": _places_2,
    "places-3": _places_3,
    "questions-1": _questions_1,
    "questions-2": _questions_2,
}


def lesson_exercises(lesson_code: str, theme: str) -> list[dict[str, Any]]:
    """Return five unique, topic-accurate exercises for one seeded lesson.

    Args:
        lesson_code: Stable lesson slug used as the exercise-code prefix.
        theme: Skill title kept for seeder compatibility; content is keyed by lesson.

    Returns:
        Ordered exercise payloads covering every §7 type.

    Raises:
        KeyError: If the lesson slug has no catalog exercises.
    """
    _ = theme
    builder = LESSON_EXERCISE_BUILDERS.get(lesson_code)
    if builder is None:
        raise KeyError(f"No catalog exercises for lesson code: {lesson_code}")
    return builder()


SKILLS: list[dict[str, Any]] = [
    {
        "code": "unit-1-greetings",
        "unit_code": "unit-1",
        "title": "Greetings",
        "description": "Say hello and goodbye.",
        "icon_key": "hand-wave",
        "order_index": 1,
        "previous_skill_code": None,
        "lessons": [
            {"code": "greetings-1", "title": "Hello there", "order_index": 1},
            {"code": "greetings-2", "title": "See you later", "order_index": 2},
            {"code": "greetings-3", "title": "Nice to meet you", "order_index": 3},
        ],
    },
    {
        "code": "unit-1-food",
        "unit_code": "unit-1",
        "title": "Food",
        "description": "Order a snack.",
        "icon_key": "coffee",
        "order_index": 2,
        "previous_skill_code": "unit-1-greetings",
        "lessons": [
            {"code": "food-1", "title": "A coffee please", "order_index": 1},
            {"code": "food-2", "title": "The menu", "order_index": 2},
        ],
    },
    {
        "code": "unit-2-family",
        "unit_code": "unit-2",
        "title": "Family",
        "description": "Talk about relatives.",
        "icon_key": "heart",
        "order_index": 1,
        "previous_skill_code": "unit-1-food",
        "lessons": [
            {"code": "family-1", "title": "My family", "order_index": 1},
            {"code": "family-2", "title": "At home", "order_index": 2},
            {"code": "family-3", "title": "Together", "order_index": 3},
        ],
    },
    {
        "code": "unit-2-travel",
        "unit_code": "unit-2",
        "title": "Travel",
        "description": "Find your way.",
        "icon_key": "plane",
        "order_index": 2,
        "previous_skill_code": "unit-2-family",
        "lessons": [
            {"code": "travel-1", "title": "The station", "order_index": 1},
            {"code": "travel-2", "title": "A ticket", "order_index": 2},
        ],
    },
    {
        "code": "unit-2-shopping",
        "unit_code": "unit-2",
        "title": "Shopping",
        "description": "Buy everyday items.",
        "icon_key": "shopping-bag",
        "order_index": 3,
        "previous_skill_code": "unit-2-travel",
        "lessons": [
            {"code": "shopping-1", "title": "How much?", "order_index": 1},
            {"code": "shopping-2", "title": "This one", "order_index": 2},
        ],
    },
    {
        "code": "unit-3-places",
        "unit_code": "unit-3",
        "title": "Places",
        "description": "Name places in town.",
        "icon_key": "map-pin",
        "order_index": 1,
        "previous_skill_code": "unit-2-shopping",
        "lessons": [
            {"code": "places-1", "title": "The park", "order_index": 1},
            {"code": "places-2", "title": "The museum", "order_index": 2},
            {"code": "places-3", "title": "Nearby", "order_index": 3},
        ],
    },
    {
        "code": "unit-3-questions",
        "unit_code": "unit-3",
        "title": "Questions",
        "description": "Ask simple questions.",
        "icon_key": "message-circle",
        "order_index": 2,
        "previous_skill_code": "unit-3-places",
        "lessons": [
            {"code": "questions-1", "title": "Where is it?", "order_index": 1},
            {"code": "questions-2", "title": "What time?", "order_index": 2},
        ],
    },
]

LEADERBOARD_LEARNERS: list[dict[str, Any]] = [
    {
        "username": "sofia_ruiz",
        "display_name": "Sofia Ruiz",
        "avatar_color": "#FF4B4B",
        "total_xp": 240,
    },
    {
        "username": "mateo_lopez",
        "display_name": "Mateo Lopez",
        "avatar_color": "#1CB0F6",
        "total_xp": 185,
    },
    {
        "username": "nina_kim",
        "display_name": "Nina Kim",
        "avatar_color": "#FFC800",
        "total_xp": 150,
    },
    {
        "username": "omar_hassan",
        "display_name": "Omar Hassan",
        "avatar_color": "#CE82FF",
        "total_xp": 110,
    },
    {
        "username": "priya_shah",
        "display_name": "Priya Shah",
        "avatar_color": "#FF86D0",
        "total_xp": 80,
    },
    {
        "username": "leo_martins",
        "display_name": "Leo Martins",
        "avatar_color": "#2B70C9",
        "total_xp": 55,
    },
    {
        "username": "hana_tanaka",
        "display_name": "Hana Tanaka",
        "avatar_color": "#00CD9C",
        "total_xp": 42,
    },
    {
        "username": "diego_perez",
        "display_name": "Diego Perez",
        "avatar_color": "#FF9600",
        "total_xp": 28,
    },
    {
        "username": "ava_williams",
        "display_name": "Ava Williams",
        "avatar_color": "#58A700",
        "total_xp": 18,
    },
]

DEFAULT_LEARNER: dict[str, Any] = {
    "username": DEFAULT_USERNAME,
    "display_name": "Demo Learner",
    "avatar_color": "#58CC02",
}

LESSON_XP_REWARD = DEFAULT_LESSON_XP_REWARD
INITIAL_COMPLETED_SKILL_CODE = "unit-1-greetings"
