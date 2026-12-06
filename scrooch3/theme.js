
(function () {
  // Main SMod color
  const navColor = '#48ff00';

  // Darken a hex color by a percentage (0-1)
  function darkenColor(hex, amount = 0.01) {
    let c = hex.slice(1);
    if (c.length === 3) c = c.split('').map(ch => ch + ch).join('');
    const num = parseInt(c, 16);
    let r = Math.floor(((num >> 16) & 0xFF) * (1 - amount));
    let g = Math.floor(((num >> 8) & 0xFF) * (1 - amount));
    let b = Math.floor((num & 0xFF) * (1 - amount));
    return `rgb(${r},${g},${b})`;
  }

  const smallBtnColor = darkenColor(navColor, 0.25);
  const outlineColor = darkenColor(navColor, 0.4);

  function applyColors() {
    // Navbar
    document.querySelectorAll(
      'div.menu-bar_menu-bar_JcuHF.box_box_2jjDp'
    ).forEach(el => {
      el.style.backgroundColor = navColor;
    });

    // Feedback button
    document.querySelectorAll('a.menu-bar_feedback-link_1BnAR')
      .forEach(link => {
        const span = link.querySelector('.button_content_3jdgj span');
        if (span) span.style.color = navColor;
      });

    // Extension buttons
    document.querySelectorAll(
      '.gui_extension-button-container_b4rCs.box_box_2jjDp button.gui_extension-button_2T7PA'
    ).forEach(b => {
      b.style.setProperty('background-color', navColor, 'important');
      b.style.setProperty('border', '2px solid ' + navColor, 'important');
      b.style.setProperty('outline', '2px solid ' + navColor, 'important');
      b.style.setProperty('box-shadow', 'none', 'important');
    });

    // Main sprite buttons
    document.querySelectorAll('.action-menu_main-button_3ccfy')
      .forEach(e => {
        e.style.background = navColor;
        e.style.outline = '4px solid ' + outlineColor;
      });

    // Small sprite buttons
    document.querySelectorAll('.action-menu_more-button_1fMGZ')
      .forEach(e => {
        e.style.background = smallBtnColor;
      });

    // Container behind small buttons
    document.querySelectorAll(
      '.action-menu_more-buttons_3Bjkq,.action-menu_more-buttons-outer_3J9yZ'
    ).forEach(e => {
      e.style.background = smallBtnColor;
      e.style.boxShadow = 'none';
      e.style.border = 'none';
    });
  }

  // Inject theme CSS
  if (!document.getElementById('tooltip-navcolor-style')) {
    const styleEl = document.createElement('style');
    styleEl.id = 'tooltip-navcolor-style';

    styleEl.textContent = `
      /* Tooltips */
      .action-menu_tooltip_3Bkh5 {
        background-color: ${navColor} !important;
        color: white !important;
        box-shadow: none !important;
      }

      .action-menu_tooltip_3Bkh5::after {
        background-color: ${navColor} !important;
        border-color: ${navColor} !important;
      }

      /* Editor tab bar */
      ul.gui_tab-list_87TYM {
        border-bottom-color: ${navColor} !important;
      }

      /* Selected editor tab */
      .gui_tab_27Unf.gui_is-selected_sHAiu {
        border-bottom: 2px solid ${navColor} !important;
      }

      /* Selected tab text */
      .gui_tab_27Unf.gui_is-selected_sHAiu span {
        color: ${navColor} !important;
      }

      /* Selected tab icon */
      .gui_tab_27Unf.gui_is-selected_sHAiu img {
        filter: brightness(0) saturate(100%)
          invert(76%) sepia(100%) saturate(3000%)
          hue-rotate(45deg) brightness(105%) !important;
      }

      /* Advanced Settings modal */
      .settings-modal_modal-content_2bE7f {
        border-color: ${navColor} !important;
      }

      /* Modal header */
      .modal_header_1h7ps {
        background-color: ${navColor} !important;
        color: white !important;
      }

      .modal_header-item-title_tLOU5 {
        color: white !important;
      }

      /* Section headings */
      .settings-modal_header_3lDNd {
        color: ${navColor} !important;
      }

      /* Section dividers */
      .settings-modal_divider_7euKA {
        background-color: ${navColor} !important;
      }

      /* Active setting */
      .settings-modal_active_1McfX {
        background-color: rgba(72, 255, 0, 0.12) !important;
      }

      /* Checkboxes */
      .settings-modal_checkbox_1dXwG {
        accent-color: ${navColor} !important;
      }

      /* Settings button */
      .settings-modal_button_15QCA {
        background-color: ${navColor} !important;
        border-color: ${navColor} !important;
      }

      /* Sprite name */
      .sprite-selector-item_sprite-name_1PXjh {
        color: ${navColor} !important;
      }

      /* Sprite information area */
      .sprite-selector-item_sprite-info_-I0i_ {
        border-color: ${navColor} !important;
      }
    `;

    document.head.appendChild(styleEl);
  }

  // Apply colors immediately
  applyColors();

  // Observe dynamic DOM changes
  const observer = new MutationObserver(() => {
    applyColors();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
})();
