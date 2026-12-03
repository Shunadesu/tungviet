#!/bin/bash
echo "==============================="
echo "   Zuna Tungviet - Quick Start"
echo "==============================="

echo ""
echo "[1/4] Installing Server dependencies..."
cd server
npm install
cd ..

echo ""
echo "[2/4] Installing Client dependencies..."
cd client
npm install
cd ..

echo ""
echo "[3/4] Installing Admin dependencies..."
cd admin
npm install
cd ..

echo ""
echo "[4/4] Installing Estimate (bao gia) dependencies..."
cd estimate
npm install
cd ..

echo ""
echo "==============================="
echo "   Installation Complete!"
echo "==============================="
echo ""
echo "To start the project:"
echo "   1. Start MongoDB"
echo "   2. Run: cd server && npm run seed (to seed data)"
echo "   3. Run: cd server && npm run dev (server on port 9007)"
echo "   4. Run: cd client && npm run dev (client on port 3000)"
echo "   5. Run: cd admin && npm run dev (admin on port 3001)"
echo "   6. Run: cd estimate && npm run dev (bao gia on port 5174)"
