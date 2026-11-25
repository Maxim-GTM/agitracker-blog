"""Synthetic preflight checks, not live gateway or provider measurements."""
from decimal import Decimal

tasks = {'task-a': {'accepted': True}, 'task-b': {'accepted': False}}
runs = {'run-a1': 'task-a', 'run-a2': 'task-a', 'run-b1': 'task-b'}
requests = [
    {'request_ref': 'req-a1', 'run_id': 'run-a1', 'cost': '0.20'},
    {'request_ref': 'req-a2', 'run_id': 'run-a2', 'cost': '0.10'},
    {'request_ref': 'req-b1', 'run_id': 'run-b1', 'cost': '0.40'},
]
unique = {r['request_ref']: r for r in requests + [requests[0]]}
assert len(unique) == 3
assert all(r['run_id'] in runs for r in unique.values())
assert all(task in tasks for task in runs.values())
total = sum((Decimal(r['cost']) for r in unique.values()), Decimal('0'))
accepted = sum(task['accepted'] for task in tasks.values())
assert total == Decimal('0.70')
assert accepted == 1
assert total / accepted == Decimal('0.70')
orphan = {'request_ref': 'req-orphan', 'run_id': 'missing-run', 'cost': None}
assert orphan['run_id'] not in runs
assert orphan['cost'] is None
proposal = {'ticket': 'fixture-1', 'label': 'reviewed', 'approval': True}
observed = {'ticket': 'fixture-1', 'label': 'reviewed', 'actions': 1}
assert proposal['approval'] and proposal['ticket'] == observed['ticket']
assert observed['label'] == proposal['label'] and observed['actions'] == 1
source = [{'owner': 'alpha', 'count': 2}, {'owner': 'beta', 'count': 3}]
assert sum(row['count'] for row in source) == 5
print('Synthetic fixture checks passed: joins, deduplication, full-cohort cost, missing values, action oracle and aggregation.')
