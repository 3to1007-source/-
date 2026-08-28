import type { SocialAccount } from '../types';
import { DIVISIONS, divisionById } from '../divisions';

interface Props {
  accounts: SocialAccount[];
  onChange: (accounts: SocialAccount[]) => void;
}

function PlatformIcon({ platform }: { platform: SocialAccount['platform'] }) {
  return <span className={`platform-icon ${platform.toLowerCase()}`}>{platform === 'YouTube' ? '▶' : '📷'}</span>;
}

export default function AccountManager({ accounts, onChange }: Props) {
  const update = (id: string, patch: Partial<SocialAccount>) => {
    onChange(accounts.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  };

  const groups = DIVISIONS.map((division) => ({
    division,
    accounts: accounts.filter((a) => a.divisionId === division.id),
  })).filter((g) => g.accounts.length > 0);

  return (
    <div className="accounts">
      <p className="accounts-hint">
        各部門のSNSアカウントを紐付けます（現在はID/URLの登録のみで、実際の自動投稿・実績取得は未接続です）。
      </p>
      {groups.map(({ division, accounts: divisionAccounts }) => (
        <section className="account-group" key={division.id}>
          <h3 className="account-group-title">
            <span className="dot" style={{ background: division.color }} />
            {division.name}
          </h3>
          <div className="account-cards">
            {divisionAccounts.map((account) => (
              <div className="account-card" key={account.id}>
                <div className="account-card-header">
                  <PlatformIcon platform={account.platform} />
                  <span className="account-platform-name">{account.platform}</span>
                  <span className={`status-badge ${account.connected ? 'on' : 'off'}`}>
                    {account.connected ? '連携済み' : '未連携'}
                  </span>
                </div>
                <label>
                  アカウントID / ユーザー名
                  <input
                    placeholder={account.platform === 'Instagram' ? '@shop_account' : 'チャンネル名'}
                    value={account.handle}
                    onChange={(e) => update(account.id, { handle: e.target.value })}
                  />
                </label>
                <label>
                  プロフィールURL
                  <input
                    placeholder="https://..."
                    value={account.url}
                    onChange={(e) => update(account.id, { url: e.target.value })}
                  />
                </label>
                <button
                  className={account.connected ? 'unlink-btn' : 'link-btn'}
                  onClick={() => update(account.id, { connected: !account.connected })}
                >
                  {account.connected ? '連携を解除' : 'このアカウントを連携する'}
                </button>
              </div>
            ))}
          </div>
        </section>
      ))}
      {groups.length === 0 && <div className="empty">部門を選択してください</div>}
    </div>
  );
}

export function accountBadges(accounts: SocialAccount[], divisionId: string) {
  const divisionAccounts = accounts.filter((a) => a.divisionId === divisionId && a.connected);
  if (divisionAccounts.length === 0) return null;
  const division = divisionById(divisionId);
  return (
    <span className="account-badges">
      {divisionAccounts.map((a) => (
        <span key={a.id} className="account-badge" title={`${division?.name ?? ''} / ${a.platform}`}>
          {a.platform === 'YouTube' ? '▶' : '📷'} {a.handle || a.platform}
        </span>
      ))}
    </span>
  );
}
