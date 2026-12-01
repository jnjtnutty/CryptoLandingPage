import Image from "next/image";
const shells = ["overview", "review", "sent"].map(
  (name) => "/images/screen-" + name + "-shell",
);
const transfer = {
  amount: "0.25 ETH",
  address: "0x7a3F…c91B",
  network: "Ethereum",
  fee: "≈ $2.10",
};
const names = ["Overview", "Review transfer", "Transfer sent"];
function Zone({ y, kind = "", children }) {
  return (
    <div className={"zone " + kind} style={{ top: y + "%" }}>
      {children}
    </div>
  );
}
function Shared() {
  return (
    <>
      <Zone y={18} kind="amount">
        {transfer.amount}
      </Zone>
      <Zone y={34} kind="row">
        <span>To</span>
        <strong aria-label={transfer.address}>
          <span aria-hidden="true" data-address>
            {transfer.address}
          </span>
        </strong>
      </Zone>
      <Zone y={40} kind="row">
        <span>Network</span>
        <strong>{transfer.network}</strong>
      </Zone>
    </>
  );
}
function ResultIcon() {
  return (
    <svg className="result-icon" viewBox="0 0 24 24" aria-hidden="true">
      <g className="lock">
        <rect x="5.25" y="10.25" width="13.5" height="10.5" rx="2.5" />
        <g className="shackle">
          <path d="M8 10.25V7.5a4 4 0 0 1 8 0" />
        </g>
        <path d="M12 14.5v2" />
      </g>
      <g className="check">
        <image href="/images/icon-check-circle.svg" width="24" height="24" />
      </g>
      <circle className="ring" cx="12" cy="12" r="9" />
    </svg>
  );
}
function Screen({ step, shared, priority }) {
  const tick = (
    <span className="tick" role="img" aria-label="Checked">
      <img src="/images/icon-tick.svg" alt="" />
    </span>
  );
  return (
    <div className={"screen screen-" + step} data-step={step} data-art="true">
      <picture>
        <source srcSet={shells[step] + ".webp"} type="image/webp" />
        <Image
          unoptimized
          src={shells[step] + ".png"}
          alt=""
          fill
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          className="shell-art"
        />
      </picture>
      {step === 0 ? (
        <>
          <Zone y={6} kind="greet">
            <i>V</i> Hello, Maya
          </Zone>
          <Zone y={13} kind="card">
            <small>Total balance</small>
            <b data-balance>$4,812.40</b>
            <small>↗ +1.8% today</small>
          </Zone>
          <Zone y={30} kind="actions">
            <b>Send</b>
            <b>Receive</b>
          </Zone>
          <Zone y={41} kind="section-label">
            Recent activity
          </Zone>
          <Zone y={45} kind="activity">
            <span>
              Received<small>0x91c2…4ad0</small>
            </span>
            <strong>+0.10 ETH</strong>
          </Zone>
          <Zone y={52} kind="activity">
            <span>
              Sent<small>0x3be8…77f1</small>
            </span>
            <strong>−0.05 ETH</strong>
          </Zone>
          <Zone y={95} kind="tabs">
            <span>Home</span>
            <span>Activity</span>
            <span>Settings</span>
          </Zone>
        </>
      ) : (
        <>
          {step === 1 ? (
            <Zone y={6}>← Back　 Review transfer</Zone>
          ) : (
            <>
              <Zone y={10} kind="icon">
                <ResultIcon />
              </Zone>
              <Zone y={26} kind="sent">
                Sent
              </Zone>
            </>
          )}
          {!shared && <Shared />}
          {step === 1 && (
            <Zone y={40} kind="tick-only">
              {tick}
            </Zone>
          )}
          <Zone y={46} kind="row">
            <span>{step === 1 ? "Network fee" : "Status"}</span>
            <strong>{step === 1 ? transfer.fee : "Sent"}</strong>
            {step === 1 && tick}
          </Zone>
          {step === 1 && (
            <>
              <Zone y={53} kind="row">
                <span>Total</span>
                <strong>{transfer.amount} + fee</strong>
              </Zone>
              <Zone y={66}>
                Transfers can't be reversed. Check the address.
              </Zone>
              <i className="scan" />
            </>
          )}
          <Zone y={78} kind="phone-action">
            {step === 1 ? "Confirm and send" : "View in activity"}
          </Zone>
        </>
      )}
    </div>
  );
}
export function Phone({ step = 0, pinned = false, priority = false }) {
  return (
    <div
      className={"phone " + (pinned ? "pinned-phone" : "")}
      role="img"
      aria-label={
        pinned
          ? "Vela wallet overview"
          : step === 0
            ? "Vela wallet overview, $4,812.40, with Send and Receive"
            : names[step] +
              ": " +
              transfer.amount +
              " to " +
              transfer.address +
              " on " +
              transfer.network +
              ", fee " +
              transfer.fee
      }
    >
      <div className="glass">
        <div className="status">9:41</div>
        {(pinned ? [0, 1, 2] : [step]).map((i) => (
          <Screen key={i} step={i} shared={pinned} priority={priority} />
        ))}
        {pinned && (
          <div className="shared">
            <Shared />
          </div>
        )}
      </div>
    </div>
  );
}
