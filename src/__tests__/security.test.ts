import { QueryValidator } from '../security.js';

const isValid = (q: string) => QueryValidator.validateQuery(q).isValid;

describe('QueryValidator.validateQuery', () => {
  it.each([
    'SELECT CreatedAt, UpdatedBy, IsDeleted FROM dbo.Facts',
    'SELECT ExecutionTime, DropOffPoint, AlteredFlag FROM dbo.Jobs',
    'SELECT a FROM dbo.X UNION ALL SELECT a FROM dbo.Y',
    'SELECT name FROM sys.objects WHERE type_desc = \'SQL_STORED_PROCEDURE\'',
  ])('allows read-only query: %s', (q) => {
    expect(isValid(q)).toBe(true);
  });

  it.each([
    'SELECT 1; UPDATE dbo.X SET a = 1',
    'SELECT 1 DROP TABLE dbo.X',
    'WITH c AS (SELECT 1 AS a) DELETE FROM dbo.X',
    'SELECT * FROM OPENROWSET(\'SQLNCLI\', \'x\', \'SELECT 1\')',
    'SELECT 1 EXEC(\'x\')',
    'SELECT 1 EXEC sp_who',
    'SELECT 1 FROM master.dbo.xp_cmdshell',
    'SELECT 1 /* hidden */',
    'SELECT 1 -- hidden',
    'UPDATE dbo.X SET a = 1',
  ])('rejects: %s', (q) => {
    expect(isValid(q)).toBe(false);
  });
});
