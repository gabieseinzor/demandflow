-- ============================================================================
-- DemandFlow - V2 : données de test (DÉVELOPPEMENT UNIQUEMENT)
-- Tous les comptes ont le même mot de passe de test : Test1234!
-- Hash BCrypt ci-dessous. À ne jamais utiliser en production.
-- ============================================================================

-- 1. Les services
INSERT INTO departments (name) VALUES
    ('Comptabilité'),
    ('Ressources humaines'),
    ('Informatique');

-- 2. Les comptes (un chef actif au maximum par service, voir l'index partiel de V1)
INSERT INTO users (first_name, last_name, email, password_hash, must_change_password, role, department_id)
VALUES
    ('Camille', 'Martin',  'camille.martin@demandflow.test',
        '$2a$10$UPtIvoXaXnttDOYjbd/2b.9S61dOLJHt5Pz6CFgEza5Ip/Ko5tNAq', FALSE, 'EMPLOYEE',
        (SELECT id FROM departments WHERE name = 'Comptabilité')),

    ('Yanis',   'Bernard', 'yanis.bernard@demandflow.test',
        '$2a$10$UPtIvoXaXnttDOYjbd/2b.9S61dOLJHt5Pz6CFgEza5Ip/Ko5tNAq', FALSE, 'EMPLOYEE',
        (SELECT id FROM departments WHERE name = 'Informatique')),

    ('Sophie',  'Leroy',   'sophie.leroy@demandflow.test',
        '$2a$10$UPtIvoXaXnttDOYjbd/2b.9S61dOLJHt5Pz6CFgEza5Ip/Ko5tNAq', FALSE, 'DEPARTMENT_HEAD',
        (SELECT id FROM departments WHERE name = 'Comptabilité')),

    ('Marc',    'Dubois',  'marc.dubois@demandflow.test',
        '$2a$10$UPtIvoXaXnttDOYjbd/2b.9S61dOLJHt5Pz6CFgEza5Ip/Ko5tNAq', FALSE, 'DEPARTMENT_HEAD',
        (SELECT id FROM departments WHERE name = 'Informatique')),

    ('Nadia',   'Petit',   'nadia.petit@demandflow.test',
        '$2a$10$UPtIvoXaXnttDOYjbd/2b.9S61dOLJHt5Pz6CFgEza5Ip/Ko5tNAq', FALSE, 'VALIDATOR',
        NULL),

    ('Admin',   'DemandFlow', 'admin@demandflow.test',
        '$2a$10$UPtIvoXaXnttDOYjbd/2b.9S61dOLJHt5Pz6CFgEza5Ip/Ko5tNAq', FALSE, 'ADMIN',
        NULL);

-- 3. Séquence pour les références DM-AAAA-NNNN (utilisée par le Service, séance 5)
CREATE SEQUENCE request_reference_seq START WITH 1 INCREMENT BY 1;
