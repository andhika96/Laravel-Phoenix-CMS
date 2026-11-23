const assert = require('node:assert/strict');

function renderProfileCards(markup, variant) {
    const originalCard = /<article class="card storage-profile"[^>]*>[\s\S]*?<\/article>/;
    assert.ok(originalCard.test(markup), 'Storage profile card is missing from the preview base.');

    return markup.replace(originalCard, card => {
        const heading = card.match(/<header[\s\S]*?<\/header>/)[0];
        const footer = card.match(/<footer[\s\S]*?<\/footer>/)[0];
        const location = card.match(/<span class="storage-location"[^>]*><\/span>/)[0];
        const pending = card.match(/<span v-if="profile.pending"[^>]*>[\s\S]*?<\/span>/)[0];
        const status = card.match(/<div class="storage-test">[\s\S]*?<\/div>/)[0];
        const opening = card
            .slice(0, card.indexOf(heading))
            .replace('class="card storage-profile"', 'class="card storage-profile profile-preview profile-preview-' + variant + '"');
        if (variant === 'koneksi') {
            const [testButton, detailButton] = footer.match(/<button[\s\S]*?<\/button>/g);
            return `${opening}${heading}
                <div class="storage-profile-body">
                    <div class="profile-preview-location-line">
                        <i class="far fa-folder" aria-hidden="true"></i>
                        <div class="profile-preview-location-value">
                            ${location}
                            ${pending}
                        </div>
                        ${detailButton}
                    </div>
                </div>
                <footer class="storage-profile-actions profile-preview-connection">
                    ${status}
                    ${testButton}
                </footer>
            </article>`;
        }

        const summary = `
            <div class="storage-profile-body">
                <div class="profile-preview-path">
                    <i class="far fa-folder" aria-hidden="true"></i>
                    <div>
                        <span class="storage-muted">Lokasi</span>
                        ${location}
                        ${pending}
                    </div>
                </div>
                ${status}
            </div>`;
        const details = `
            <dl class="storage-profile-body profile-preview-facts">
                <div>
                    <dt>Lokasi</dt>
                    <dd>${location}${pending}</dd>
                </div>
                <div>
                    <dt>Koneksi</dt>
                    <dd>${status}</dd>
                </div>
            </dl>`;

        return opening + heading + (variant === 'ringkasan' ? summary : details) + footer + '</article>';
    });
}

module.exports = renderProfileCards;
