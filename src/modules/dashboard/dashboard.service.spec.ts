import { dbPool } from '../../database/db.pool';
import { DashboardService } from './dashboard.service';

jest.mock('../../database/db.pool', () => ({
  dbPool: { query: jest.fn() },
}));

describe('DashboardService', () => {
  let service: DashboardService;

  beforeEach(() => {
    service = new DashboardService();
    jest.clearAllMocks();
  });

  it('applies participant-only filters only to participant totals', async () => {
    jest
      .mocked(dbPool.query)
      .mockResolvedValue({ rows: [{ count: '3' }] } as never);

    const summary = await service.getDashboardSummary({ caste: 'OBC' });

    expect(summary.total_trainings).toBe(3);
    const calls = jest.mocked(dbPool.query).mock.calls;
    expect(calls).toHaveLength(8);
    expect(calls[4][0]).toContain('p.caste = $1');
    expect(calls[4][1]).toEqual(['OBC']);
    expect(
      calls.filter(([, params]) => JSON.stringify(params).includes('"OBC"')),
    ).toHaveLength(1);
  });

  it('returns participant category and normalized attendance counts', async () => {
    jest
      .mocked(dbPool.query)
      .mockResolvedValueOnce({
        rows: [{ category: 'Women', count: '2' }],
      } as never)
      .mockResolvedValueOnce({ rows: [{ caste: 'OBC', count: '1' }] } as never)
      .mockResolvedValueOnce({
        rows: [
          { social_category: 'OBC', gender: 'Female', count: '1' },
          { social_category: 'SC', gender: 'Unknown', count: '1' },
        ],
      } as never)
      .mockResolvedValueOnce({
        rows: [{ education: 'Graduate', count: '2' }],
      } as never)
      .mockResolvedValueOnce({
        rows: [
          { attendance_status: 'Present', count: '2' },
          { attendance_status: 'absent', count: '1' },
        ],
      } as never);

    await expect(service.getParticipantStats()).resolves.toEqual({
      by_social_category: [
        { social_category: 'GEN', count: 0 },
        { social_category: 'OBC', count: 1 },
        { social_category: 'SC', count: 1 },
        { social_category: 'ST', count: 0 },
        { social_category: 'EWS', count: 0 },
        { social_category: 'UNKNOWN', count: 0 },
      ],
      by_gender: [
        { gender: 'Female', count: 1 },
        { gender: 'Male', count: 0 },
        { gender: 'Unknown', count: 1 },
      ],
      social_category_gender: [
        { social_category: 'OBC', gender: 'Female', count: 1 },
        { social_category: 'SC', gender: 'Unknown', count: 1 },
      ],
      by_category: [{ category: 'Women', count: 2 }],
      by_caste: [{ caste: 'OBC', count: 1 }],
      by_education: [{ education: 'Graduate', count: 2 }],
      attendance_stats: { present: 2, absent: 1, late: 0 },
    });
  });

  it('applies dashboard filters to social-category and gender statistics', async () => {
    jest.mocked(dbPool.query).mockResolvedValue({ rows: [] } as never);

    await service.getParticipantStats({ district_cd: '7' });

    const groupedStatsQuery = jest
      .mocked(dbPool.query)
      .mock.calls.find(([query]) =>
        String(query).includes('WITH participant_groups AS'),
      );

    expect(groupedStatsQuery?.[0]).toContain('l.district_cd = $1');
    expect(groupedStatsQuery?.[1]).toEqual(['7']);
  });

  it('joins participant education and attendance stats by training id', async () => {
    jest.mocked(dbPool.query).mockResolvedValue({ rows: [] } as never);

    await service.getParticipantStats();

    const queries = jest
      .mocked(dbPool.query)
      .mock.calls.map(([query]) => String(query));
    const educationQuery = queries.find((query) =>
      query.includes('SELECT p.education'),
    );
    const attendanceQuery = queries.find((query) =>
      query.includes('SELECT p.attendance_status'),
    );

    expect(educationQuery).toContain('ON p.training_id = t.id');
    expect(attendanceQuery).toContain('ON p.training_id = t.id');
    expect(educationQuery).not.toMatch(/\bt\.subject\b/);
    expect(educationQuery).not.toContain('p.village');
    expect(attendanceQuery).not.toMatch(/\bt\.subject\b/);
    expect(attendanceQuery).not.toContain('p.village');
  });
});
