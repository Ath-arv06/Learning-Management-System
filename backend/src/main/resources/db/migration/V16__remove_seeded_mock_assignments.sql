-- =============================================================================
-- Migration: V16__remove_seeded_mock_assignments.sql
-- Description: Removes pre-seeded mock assignments so Upcoming Deadlines and
--              Assignments only display real assignments published by faculty.
-- =============================================================================

DELETE FROM assignments
WHERE title IN (
    'Lab 1: Balanced Binary Search Trees (AVL & Red-Black)',
    'ER Diagram & BCNF Schema Normalization Project',
    'POSIX Multi-threaded Producer-Consumer Lab'
);
