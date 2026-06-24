#!/bin/bash

API_URL="http://localhost:5000/api/listings"

echo "=== TEST 1: Create a Barter Listing ==="
RES1=$(curl -s -X POST $API_URL \
  -H "Content-Type: application/json" \
  -d '{
    "ownerId": "user123",
    "type": "barter",
    "title": "I know digital marketing, want to learn coding",
    "description": "Offering my marketing skills in exchange for React basics.",
    "skillOffered": {
      "skillName": "Digital Marketing",
      "yearsOfExperience": 3,
      "proficiencyLevel": "advanced"
    },
    "skillWanted": {
      "skillName": "Coding"
    }
  }')
echo $RES1 | jq . 2>/dev/null || echo $RES1
LISTING1_ID=$(echo $RES1 | grep -o '"_id":"[^"]*' | grep -o '[^"]*$')
echo "Listing 1 ID: $LISTING1_ID"
echo ""

echo "=== TEST 2: Create a Paid Listing ==="
RES2=$(curl -s -X POST $API_URL \
  -H "Content-Type: application/json" \
  -d '{
    "ownerId": "user456",
    "type": "paid",
    "title": "Teaching React for $50",
    "description": "A 4-week deep dive into React.",
    "skillOffered": {
      "skillName": "React",
      "yearsOfExperience": 5,
      "proficiencyLevel": "expert"
    },
    "price": 50,
    "duration": "4 weeks",
    "syllabus": "Week 1: Hooks. Week 2: Context..."
  }')
echo $RES2 | jq . 2>/dev/null || echo $RES2
echo ""

echo "=== TEST 3: Create a Second Barter Listing (Matching) ==="
RES3=$(curl -s -X POST $API_URL \
  -H "Content-Type: application/json" \
  -d '{
    "ownerId": "user789",
    "type": "barter",
    "title": "Knows coding, wants marketing",
    "description": "I can teach you coding if you teach me marketing.",
    "skillOffered": {
      "skillName": "Coding",
      "yearsOfExperience": 4,
      "proficiencyLevel": "advanced"
    },
    "skillWanted": {
      "skillName": "Digital Marketing"
    }
  }')
echo $RES3 | jq . 2>/dev/null || echo $RES3
echo ""

echo "=== TEST 4: Get All Open Listings ==="
curl -s -X GET $API_URL | jq . 2>/dev/null || curl -s -X GET $API_URL
echo ""
echo ""

echo "=== TEST 5: Suggested Matches for Listing 1 ==="
curl -s -X GET "$API_URL/$LISTING1_ID/suggested-matches" | jq . 2>/dev/null || curl -s -X GET "$API_URL/$LISTING1_ID/suggested-matches"
echo ""
echo ""

echo "=== TEST 6: Close Listing 1 with WRONG Owner ID ==="
curl -s -X PATCH "$API_URL/$LISTING1_ID/close" \
  -H "Content-Type: application/json" \
  -d '{"ownerId": "wrong_user"}' | jq . 2>/dev/null || curl -s -X PATCH "$API_URL/$LISTING1_ID/close" -H "Content-Type: application/json" -d '{"ownerId": "wrong_user"}'
echo ""
echo ""

echo "=== TEST 7: Close Listing 1 with CORRECT Owner ID ==="
curl -s -X PATCH "$API_URL/$LISTING1_ID/close" \
  -H "Content-Type: application/json" \
  -d '{"ownerId": "user123"}' | jq . 2>/dev/null || curl -s -X PATCH "$API_URL/$LISTING1_ID/close" -H "Content-Type: application/json" -d '{"ownerId": "user123"}'
echo ""
