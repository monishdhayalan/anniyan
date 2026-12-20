// Where complaints are kept. Today: this browser's localStorage. When the site gets a server
// and database, write an ApiComplaintStore with the same three methods (fetch to your API)
// and export it as `complaints` below. Nothing else in the site needs to change.

export interface NewComplaint {
  accused: string;
  crime: string;
  punishmentId: string;
  lang: 'en' | 'ta';
}

export interface Complaint extends NewComplaint {
  caseNo: string;
  filedAt: string; // ISO date
}

export interface ComplaintStore {
  list(): Promise<Complaint[]>;
  add(complaint: NewComplaint): Promise<Complaint>;
  clear(): Promise<void>;
}

const KEY = 'anniyan.complaints.v1';

function makeCaseNo(): string {
  const year = new Date().getFullYear();
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  const code = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
  return `ANN-${year}-${code}`;
}

class LocalComplaintStore implements ComplaintStore {
  private read(): Complaint[] {
    try {
      const data = JSON.parse(localStorage.getItem(KEY) ?? '[]');
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  async list(): Promise<Complaint[]> {
    return this.read().sort((a, b) => b.filedAt.localeCompare(a.filedAt));
  }

  async add(complaint: NewComplaint): Promise<Complaint> {
    const saved: Complaint = { ...complaint, caseNo: makeCaseNo(), filedAt: new Date().toISOString() };
    const all = this.read();
    all.push(saved);
    localStorage.setItem(KEY, JSON.stringify(all.slice(-200)));
    return saved;
  }

  async clear(): Promise<void> {
    localStorage.removeItem(KEY);
  }
}

export const complaints: ComplaintStore = new LocalComplaintStore();
