#!/bin/bash

API_LISTINGS="http://localhost:5000/api/listings"
API_OFFERS="http://localhost:5000/api/offers"

echo "=== 1. Create Barter Listing (userA) ==="
RES1=$(curl -s -X POST $API_LISTINGS \
  -H "Content-Type: application/json" \
  -d '{
    "ownerId": "userA",
    "type": "barter",
    "title": "Need Design, Offer Backend",
    "description": "I can build your node API if you design my app.",
    "skillOffered": {
      "skillName": "NodeJS",
      "yearsOfExperience": 5,
      "proficiencyLevel": "expert"
    },
    "skillWanted": {
      "skillName": "Figma"
    }
  }')
echo $RES1 | jq . 2>/dev/null || echo $RES1
LISTING_BARTER_ID=$(echo $RES1 | grep -o '"_id":"[^"]*' | grep -o '[^"]*$')
echo ""

echo "=== 2. Create Paid Listing (userB) ==="
RES2=$(curl -s -X POST $API_LISTINGS \
  -H "Content-Type: application/json" \
  -d '{
    "ownerId": "userB",
    "type": "paid",
    "title": "Learn Figma Fast",
    "description": "I will teach you Figma in 2 weeks for $100.",
    "skillOffered": {
      "skillName": "Figma",
      "yearsOfExperience": 3,
      "proficiencyLevel": "advanced"
    },
    "price": 100,
    "duration": "2 weeks"
  }')
echo $RES2 | jq . 2>/dev/null || echo $RES2
LISTING_PAID_ID=$(echo $RES2 | grep -o '"_id":"[^"]*' | grep -o '[^"]*$')
echo ""

echo "=== 3. Submit Barter Offer from userC on Listing 1 ==="
RES3=$(curl -s -X POST $API_OFFERS \
  -H "Content-Type: application/json" \
  -d '{
    "listingId": "'$LISTING_BARTER_ID'",
    "fromUserId": "userC",
    "skillOffered": {
      "skillName": "Figma",
      "yearsOfExperience": 2,
      "proficiencyLevel": "intermediate"
    }
  }')
echo $RES3 | jq . 2>/dev/null || echo $RES3
OFFER1_ID=$(echo $RES3 | grep -o '"_id":"[^"]*' | grep -o '[^"]*$')
echo ""

echo "=== 4. Submit Second Barter Offer from userD on Listing 1 ==="
RES4=$(curl -s -X POST $API_OFFERS \
  -H "Content-Type: application/json" \
  -d '{
    "listingId": "'$LISTING_BARTER_ID'",
    "fromUserId": "userD",
    "skillOffered": {
      "skillName": "UI/UX Design",
      "yearsOfExperience": 6,
      "proficiencyLevel": "expert"
    }
  }')
echo $RES4 | jq . 2>/dev/null || echo $RES4
OFFER2_ID=$(echo $RES4 | grep -o '"_id":"[^"]*' | grep -o '[^"]*$')
echo ""

echo "=== 5. Try Submitting Duplicate Pending Offer from userC on Listing 1 ==="
curl -s -X POST $API_OFFERS \
  -H "Content-Type: application/json" \
  -d '{
    "listingId": "'$LISTING_BARTER_ID'",
    "fromUserId": "userC",
    "skillOffered": {
      "skillName": "Photoshop",
      "yearsOfExperience": 4,
      "proficiencyLevel": "expert"
    }
  }' | jq . 2>/dev/null || curl -s -X POST $API_OFFERS -H "Content-Type: application/json" -d '...'
echo ""
echo ""

echo "=== 6. Try having userA (owner) submit an offer on their own listing ==="
curl -s -X POST $API_OFFERS \
  -H "Content-Type: application/json" \
  -d '{
    "listingId": "'$LISTING_BARTER_ID'",
    "fromUserId": "userA",
    "skillOffered": {
      "skillName": "HTML",
      "yearsOfExperience": 1,
      "proficiencyLevel": "beginner"
    }
  }' | jq . 2>/dev/null || curl -s -X POST $API_OFFERS -H "Content-Type: application/json" -d '...'
echo ""
echo ""

echo "=== 7. Accept userC'\''s offer on Listing 1 (by userA) ==="
curl -s -X PATCH "$API_OFFERS/$OFFER1_ID/accept" \
  -H "Content-Type: application/json" \
  -d '{"respondingUserId": "userA"}' | jq . 2>/dev/null || curl -s -X PATCH "$API_OFFERS/$OFFER1_ID/accept" -H "Content-Type: application/json" -d '{"respondingUserId": "userA"}'
echo ""
echo "-> Checking Listing 1 status (should be closed):"
curl -s -X GET "$API_LISTINGS/$LISTING_BARTER_ID" | jq .status 2>/dev/null || echo ""
echo "-> Checking userD'\''s offer status (should be auto-rejected):"
curl -s -X GET "$API_OFFERS/listing/$LISTING_BARTER_ID" | jq '.[] | select(.fromUserId=="userD") | .status' 2>/dev/null || echo ""
echo ""

echo "=== 8. Submit Paid Enrollment Request on Listing 2 from userE ==="
RES8=$(curl -s -X POST $API_OFFERS \
  -H "Content-Type: application/json" \
  -d '{
    "listingId": "'$LISTING_PAID_ID'",
    "fromUserId": "userE",
    "message": "I really want to learn Figma!"
  }')
echo $RES8 | jq . 2>/dev/null || echo $RES8
OFFER_PAID1_ID=$(echo $RES8 | grep -o '"_id":"[^"]*' | grep -o '[^"]*$')
echo ""

echo "=== 9. Accept userE'\''s paid request (by userB) ==="
curl -s -X PATCH "$API_OFFERS/$OFFER_PAID1_ID/accept" \
  -H "Content-Type: application/json" \
  -d '{"respondingUserId": "userB"}' | jq . 2>/dev/null || curl -s -X PATCH "$API_OFFERS/$OFFER_PAID1_ID/accept" -H "Content-Type: application/json" -d '{"respondingUserId": "userB"}'
echo ""
echo "-> Checking Listing 2 status (should still be open):"
curl -s -X GET "$API_LISTINGS/$LISTING_PAID_ID" | jq .status 2>/dev/null || echo ""
echo ""

echo "=== 10. Submit SECOND Paid Request on Listing 2 (userF) and Accept ==="
RES10=$(curl -s -X POST $API_OFFERS \
  -H "Content-Type: application/json" \
  -d '{
    "listingId": "'$LISTING_PAID_ID'",
    "fromUserId": "userF",
    "message": "Count me in too!"
  }')
echo $RES10 | jq . 2>/dev/null || echo $RES10
OFFER_PAID2_ID=$(echo $RES10 | grep -o '"_id":"[^"]*' | grep -o '[^"]*$')

curl -s -X PATCH "$API_OFFERS/$OFFER_PAID2_ID/accept" \
  -H "Content-Type: application/json" \
  -d '{"respondingUserId": "userB"}' | jq . 2>/dev/null || curl -s -X PATCH "$API_OFFERS/$OFFER_PAID2_ID/accept" -H "Content-Type: application/json" -d '{"respondingUserId": "userB"}'
echo ""
