#!/bin/bash

# Script pour corriger les séquences PostgreSQL désynchronisées
# Usage: ./fix-sequences.sh

echo "🔧 Correction des séquences PostgreSQL..."

# Charger les variables d'environnement
if [ -f ../.env ]; then
    export $(cat ../.env | grep -v '#' | xargs)
elif [ -f .env ]; then
    export $(cat .env | grep -v '#' | xargs)
fi

# Construire l'URL de connexion PostgreSQL
DB_URL=${DB_URL:-"postgresql://${DB_USER}:${DB_PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_NAME}"}

# Exécuter le script SQL
if command -v psql &> /dev/null; then
    echo "📊 Exécution du script SQL via psql..."
    psql "$DB_URL" -f fix-sequences.sql
    echo "✅ Séquences corrigées avec succès!"
else
    echo "❌ psql n'est pas installé. Utilisez la méthode alternative ci-dessous:"
    echo ""
    echo "Exécutez manuellement dans votre client PostgreSQL:"
    cat fix-sequences.sql
fi



