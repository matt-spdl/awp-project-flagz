// Builds the questions of a quiz.
//
// Every question has the same 5 keys, whatever the quiz type:
//      index, type, prompt, choices, correct_choice_id
// Only the content of "prompt" and of each choice depends on the quiz type.
// "choices" is an object: the key is the choice id.
//
// Example for the "flag_choice" type:
// {
//   index: 0,
//   type: 'flag_choice',
//   prompt: { country_id: '...', flag_url: 'https://.../fr.svg' },
//   choices: {
//     A: { country_id: '...', country_name: 'Italy',  flag_url: 'https://.../it.svg' },
//     B: { country_id: '...', country_name: 'France', flag_url: 'https://.../fr.svg' },
//     C: { ... },
//     D: { ... }
//   },
//   correct_choice_id: 'B'
// }

const QUIZ_TYPE = 'flag_choice'
const CHOICE_IDS = ['A', 'B', 'C', 'D']
const NUMBER_OF_CHOICES = CHOICE_IDS.length

// Returns a new array with the items in random order (Fisher-Yates algorithm)
function shuffle(items) {
  const result = [...items]

  for (let i = result.length - 1; i > 0; i--) {
    const randomIndex = Math.floor(Math.random() * (i + 1))
    const temp = result[i]
    result[i] = result[randomIndex]
    result[randomIndex] = temp
  }

  return result
}

// Chooses which countries will be asked.
// With focusUndiscovered, the countries the user has not mastered come first,
// and mastered countries are only used if there are not enough undiscovered ones.
function pickCountries(countries, questionCount, masteredCountryIds, focusUndiscovered) {
  if (!focusUndiscovered) {
    return shuffle(countries).slice(0, questionCount)
  }

  const undiscovered = countries.filter((country) => !masteredCountryIds.includes(country.id))
  const mastered = countries.filter((country) => masteredCountryIds.includes(country.id))

  const selected = [...shuffle(undiscovered), ...shuffle(mastered)].slice(0, questionCount)

  // Shuffle again so mastered countries are not all at the end of the quiz
  return shuffle(selected)
}

function buildFlagQuestion(country, allCountries, index) {
  // Wrong answers: other random countries from the same pool
  const otherCountries = allCountries.filter((other) => other.id !== country.id)
  const wrongCountries = shuffle(otherCountries).slice(0, NUMBER_OF_CHOICES - 1)

  const choiceCountries = shuffle([country, ...wrongCountries])

  // Build { A: {...}, B: {...}, C: {...}, D: {...} }
  const choices = {}
  let correctChoiceId = null

  choiceCountries.forEach((choiceCountry, position) => {
    const choiceId = CHOICE_IDS[position]

    choices[choiceId] = {
      country_id: choiceCountry.id,
      country_name: choiceCountry.name,
      flag_url: choiceCountry.flag_url_svg,
    }

    if (choiceCountry.id === country.id) correctChoiceId = choiceId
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

export { QUIZ_TYPE, NUMBER_OF_CHOICES, generateFlagQuestions }
