# Test 1 - Directional Consistency
import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from ai_brain.reasoning_brain import analyze

print('Test 1: Directional Consistency')
print('=' * 70)
print()

q1 = analyze('What is the probability of a US recession in 6 months?')
print('Question 1 - Direct recession probability:')
print(f'  Verdict: {q1["verdict"][:100]}')
print(f'  Confidence: {q1["confidence"]*100:.0f}%')
print()

q2 = analyze('What is the US economic outlook for the next year?')
print('Question 2 - General US economic outlook:')
print(f'  Verdict: {q2["verdict"][:100]}')
print(f'  Confidence: {q2["confidence"]*100:.0f}%')
print()

q3 = analyze('Should I short US equities right now?')
print('Question 3 - Investment recommendation on US equities:')
print(f'  Recommendation: {q3["recommendation"][:100]}')
print()

print('=' * 70)
print('Analysis: All three should agree directionally.')
print('If Q1 says 70% recession but Q3 recommends buying, the brain is inconsistent.')
print('=' * 70)
