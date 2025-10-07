-- Script pour réinitialiser les séquences PostgreSQL
-- À exécuter quand vous avez l'erreur "duplicate key value violates unique constraint"

-- Réinitialiser la séquence pour la table 'area'
SELECT setval(pg_get_serial_sequence('area', 'id'), COALESCE(MAX(id), 1)) FROM area;

-- Réinitialiser la séquence pour la table 'action'
SELECT setval(pg_get_serial_sequence('action', 'id'), COALESCE(MAX(id), 1)) FROM action;

-- Réinitialiser la séquence pour la table 'reaction'
SELECT setval(pg_get_serial_sequence('reaction', 'id'), COALESCE(MAX(id), 1)) FROM reaction;

-- Réinitialiser la séquence pour la table 'user'
SELECT setval(pg_get_serial_sequence('user', 'id'), COALESCE(MAX(id), 1)) FROM "user";

-- Réinitialiser la séquence pour la table 'service'
SELECT setval(pg_get_serial_sequence('service', 'id'), COALESCE(MAX(id), 1)) FROM service;

-- Réinitialiser la séquence pour la table 'action_catalog'
SELECT setval(pg_get_serial_sequence('action_catalog', 'id'), COALESCE(MAX(id), 1)) FROM action_catalog;

-- Réinitialiser la séquence pour la table 'reaction_catalog'
SELECT setval(pg_get_serial_sequence('reaction_catalog', 'id'), COALESCE(MAX(id), 1)) FROM reaction_catalog;

-- Vérifier les séquences (optionnel)
-- SELECT * FROM pg_sequences WHERE schemaname = 'public';



