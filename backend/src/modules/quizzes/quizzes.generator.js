// Every question keeps the same keys (index, type, prompt, choices, correct_choice_id)
// We implement quiz type in case we want to add more types in the future, like "country name to flag" or "capital to country".
const QUIZ_TYPE = 'flag_choice'
const CHOICE_IDS = ['A', 'B', 'C', 'D']

// These territories use exactly the same flag as another country so they are never mixed in the same question.
const SAME_FLAG_GROUPS = [
  ['US', 'UM'],
  ['NO', 'BV', 'SJ'],
]

function haveSameFlag(countryA, countryB) {
  for (const group of SAME_FLAG_GROUPS) {
    if (group.includes(countryA.iso2) && group.includes(countryB.iso2)) {
      return true
    }
  }
  return false
}

function shuffle(items) {
  const result = [...items]

  // It's the Fisher-Yates shuffle algorithm
  // It randomly swaps each item with another one including itself.
  for (let i = result.length - 1; i > 0; i--) {
    const randomIndex = Math.floor(Math.random() * (i + 1))
    const temp = result[i]
    result[i] = result[randomIndex]
    result[randomIndex] = temp
  }

  return result
}

// Focus on undiscovered countries means that the user will get new countries first.
function pickCountries(countries, questionCount, masteredCountryIds, focusUndiscovered) {
  if (!focusUndiscovered) {
    return shuffle(countries).slice(0, questionCount)
  }

  const undiscovered = countries.filter((country) => !masteredCountryIds.includes(country.id))
  const mastered = countries.filter((country) => masteredCountryIds.includes(country.id))

  // Mastered countries only fill the gaps when there are not enough new ones
  const selected = [...shuffle(undiscovered), ...shuffle(mastered)].slice(0, questionCount)

  // Otherwise the mastered countries would always be the last questions
  return shuffle(selected)
}

function buildFlagQuestion(country, allCountries, index) {
  // We need to pick wrong choices that don't have the same flag as the right one.
  const otherCountries = allCountries.filter((other) => {
    return other.id !== country.id && !haveSameFlag(other, country)
  })
  // We shuffle the wrong choices so the user doesn't always see the same countries in the same order.
  const wrongCountries = shuffle(otherCountries).slice(0, CHOICE_IDS.length - 1)

  const choiceCountries = shuffle([country, ...wrongCountries])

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

  return {
    index,
    type: QUIZ_TYPE,
    prompt: { country_id: country.id, flag_url: country.flag_url_svg },
    choices,
    correct_choice_id: correctChoiceId,
  }
}

function generateFlagQuestions({
  countries,
  questionCount,
  masteredCountryIds,
  focusUndiscovered,
}) {
  const askedCountries = pickCountries(
    countries,
    questionCount,
    masteredCountryIds,
    focusUndiscovered,
  )

  return askedCountries.map((country, index) => buildFlagQuestion(country, countries, index))
}

export { QUIZ_TYPE, generateFlagQuestions }
