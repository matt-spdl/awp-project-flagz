// This file creates the questions of a quiz.
// It only receives a list of countries and returns questions.

// Every question has the same keys: index, type, prompt, choices and correct_choice_id.
// Only "flag_choice" exists today, but keeping the same keys means we can add other
// quiz types later (like "capital to country") without changing the database or the front.

const QUIZ_TYPE = 'flag_choice'

// Each question has 4 choices, called A, B, C and D
const CHOICE_IDS = ['A', 'B', 'C', 'D']

// Some territories use exactly the same flag as another country.
// If they were in the same question, the user would see two right answers,
// so we never put them together.
const SAME_FLAG_GROUPS = [
  ['US', 'UM'],
  ['NO', 'BV', 'SJ'],
]

// Returns true when the two countries share the same flag (they are in the same group)
function haveSameFlag(countryA, countryB) {
  for (const group of SAME_FLAG_GROUPS) {
    if (group.includes(countryA.iso2) && group.includes(countryB.iso2)) {
      return true
    }
  }
  return false
}

// Returns a copy of the list in a random order
function shuffle(items) {
  const result = [...items]

  // This is the Fisher-Yates shuffle algorithm: we go from the end of the list to the start,
  // and swap each item with a random item before it or with itself.
  for (let i = result.length - 1; i > 0; i--) {
    const randomIndex = Math.floor(Math.random() * (i + 1))
    const temp = result[i]
    result[i] = result[randomIndex]
    result[randomIndex] = temp
  }

  return result
}

// Chooses the countries the user will have to guess.
// With "focus on undiscovered" the user gets the countries they have not found yet.
function pickCountries(countries, questionCount, masteredCountryIds, focusUndiscovered) {
  // For normal quiz we just take random countries
  if (!focusUndiscovered) {
    return shuffle(countries).slice(0, questionCount)
  }

  const undiscovered = countries.filter((country) => !masteredCountryIds.includes(country.id))
  const mastered = countries.filter((country) => masteredCountryIds.includes(country.id))

  // Mastered countries are only used when there are
  // not enough new ones to reach the number of questions.
  const selected = [...shuffle(undiscovered), ...shuffle(mastered)].slice(0, questionCount)

  // We shuffle one more time, or the mastered countries would always be the last questions
  return shuffle(selected)
}

// Creates one question based on a flag to guess and 4 country names to choose from
function buildFlagQuestion(country, allCountries, index) {
  // The wrong choices can be any other country, except the ones with the same flag
  const otherCountries = allCountries.filter((other) => {
    return other.id !== country.id && !haveSameFlag(other, country)
  })

  // We take 3 random wrong choices (4 choices minus the right one)
  const wrongCountries = shuffle(otherCountries).slice(0, CHOICE_IDS.length - 1)

  // We mix the right answer with the wrong ones, so it is not always at the same place
  const choiceCountries = shuffle([country, ...wrongCountries])

  // We give each country a letter (A, B, C, D) and remember which letter is the right one
  const choices = {}
  let correctChoiceId = null

  choiceCountries.forEach((choiceCountry, position) => {
    const choiceId = CHOICE_IDS[position]

    choices[choiceId] = {
      country_id: choiceCountry.id,
      country_name: choiceCountry.name,
      flag_url: choiceCountry.flag_url_svg,
    }

    if (choiceCountry.id === country.id) {
      correctChoiceId = choiceId
    }
  })

  // In this json object "prompt" is what the user sees (the flag)
  // "choices" are the possible answers
  return {
    index,
    type: QUIZ_TYPE,
    prompt: { country_id: country.id, flag_url: country.flag_url_svg },
    choices,
    correct_choice_id: correctChoiceId,
  }
}

// The main function, used by the controller. It creates all the questions of a new quiz
function generateFlagQuestions({
  countries,
  questionCount,
  masteredCountryIds,
  focusUndiscovered,
}) {
  // First we choose the countries to guess
  const askedCountries = pickCountries(
    countries,
    questionCount,
    masteredCountryIds,
    focusUndiscovered,
  )

  // then we build one question for each of them.
  // The wrong choices come from all the countries of the quiz, not only the asked ones.
  return askedCountries.map((country, index) => buildFlagQuestion(country, countries, index))
}

export { QUIZ_TYPE, generateFlagQuestions }
