'use client';

import { Icon } from './ui';

export default function Modal({ title, onClose, children }) {
  return (
    <>
      <dialog className="admin-modal" open>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-button" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
        </div>
        <div className="modal-body">{children}</div>
      </dialog>
      <div className="drawer-backdrop open" onClick={onClose} />
    </>
  );
}
