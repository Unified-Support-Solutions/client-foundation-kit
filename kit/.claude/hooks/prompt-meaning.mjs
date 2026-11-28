// UserPromptSubmit: give the prompt meaning. Match its words to ontology terms and add their definitions.
import { readStdin, emit, loadOntology, matchTerms, describe } from './lib.mjs';

const { prompt = '' } = readStdin();
const hits = matchTerms(prompt, loadOntology());
if (hits.length) {
  emit('UserPromptSubmit', [
    'MEANING (from 2-customer-value-model/ontology.md). Use these definitions. If a term is TO CONFIRM, say so and ask before you rely on it.',
    ...hits.map(describe),
  ].join('\n'));
}
