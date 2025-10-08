import { Row } from '../../db';

interface MetricType {
  value: string;
}

export class Metric extends Row {
  id: number = 0;
  name: string = '';
  value: number = 0;
  type: MetricType = { value: '' };
  icon: string = '';
  goal: number = 0;
  start: number = 0;

  logs(): LogEntry[] {
      return LogEntry.all().filter(log => log.metricId === this.id);
  }
}

export class LogEntry extends Row {
  id: number = 0;
  metricId: number = 0;
  value: number = 0;
  loggedAt: Date = new Date();
  notes: string = '';
}