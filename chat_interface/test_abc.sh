echo "Scenario A: Hi"
curl -s -X POST http://localhost:3000/api/test-canvas -H "Content-Type: application/json" -d '{"pose": "Hi", "events": []}'
echo ""
echo "Scenario B: Simple lookup"
curl -s -X POST http://localhost:3000/api/test-canvas -H "Content-Type: application/json" -d '{"pose": "What is Priya'\''s PTO balance?", "events": [{"toolName": "pto_balance_lookup"}]}'
echo ""
echo "Scenario C: Atomic mutation"
curl -s -X POST http://localhost:3000/api/test-canvas -H "Content-Type: application/json" -d '{"pose": "Change John'\''s title to Senior Engineer.", "events": [{"toolName": "update_hris"}]}'
echo ""
