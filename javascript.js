document.addEventListener('DOMContentLoaded', () => {
    // --- State Elements & Storage ---
    let skillsList = [];
    let profilePicBase64 = '';

    // Form inputs
    const form = document.getElementById('portfolio-form');
    const inputName = document.getElementById('input-name');
    const inputTitle = document.getElementById('input-title');
    const inputBio = document.getElementById('input-bio');
    const skillTagInput = document.getElementById('skill-tag-input');
    const tagsContainer = document.getElementById('tags-container');
    const themeSelect = document.getElementById('theme-select');

    // Social inputs
    const inputGithub = document.getElementById('input-github');
    const inputLinkedin = document.getElementById('input-linkedin');
    const inputTwitter = document.getElementById('input-twitter');
    const inputWebsite = document.getElementById('input-website');

    // Upload Elements
    const profilePicInput = document.getElementById('profile-pic-input');
    const uploadZone = document.getElementById('upload-zone');
    const uploadPreviewContainer = document.getElementById('upload-preview-container');
    const uploadPreviewImg = document.getElementById('upload-preview-img');
    const removeImgBtn = document.getElementById('remove-img-btn');

    // Buttons
    const generateBtn = document.getElementById('generate-btn');
    const downloadBtn = document.getElementById('download-btn');

    // Preview Elements
    const previewEmptyState = document.getElementById('preview-empty-state');
    const previewLayout = document.getElementById('preview-layout');
    const livePortfolioPreview = document.getElementById('live-portfolio-preview');
    const portAvatarWrapper = document.getElementById('port-avatar-wrapper');
    const portAvatar = document.getElementById('port-avatar');
    const portName = document.getElementById('port-name');
    const portTitle = document.getElementById('port-title');
    const portBio = document.getElementById('port-bio');
    const portSkills = document.getElementById('port-skills');
    const portSocials = document.getElementById('port-socials');

    // Toast element
    const toast = document.getElementById('toast');

    // --- Dynamic Real-time Live Preview Handler ---
    const textInputs = [inputName, inputTitle, inputBio, inputGithub, inputLinkedin, inputTwitter, inputWebsite];

    textInputs.forEach(input => {
        input.addEventListener('input', updateLivePreview);
    });

    themeSelect.addEventListener('change', () => {
        updateThemeClass();
        updateLivePreview();
    });

    function updateThemeClass() {
        const selectedTheme = themeSelect.value;
        // Reset classes
        livePortfolioPreview.className = '';
        livePortfolioPreview.classList.add(`portfolio-theme-${selectedTheme}`);
    }

    function updateLivePreview() {
        // Toggle empty state if no inputs are filled
        const hasContent = inputName.value.trim() ||
            inputTitle.value.trim() ||
            inputBio.value.trim() ||
            skillsList.length > 0 ||
            profilePicBase64 ||
            inputGithub.value.trim() ||
            inputLinkedin.value.trim() ||
            inputTwitter.value.trim() ||
            inputWebsite.value.trim();

        if (!hasContent) {
            previewEmptyState.classList.remove('hide');
            previewLayout.classList.add('hide');
            return;
        }

        previewEmptyState.classList.add('hide');
        previewLayout.classList.remove('hide');

        // Sync Text Inputs
        portName.textContent = inputName.value.trim() || 'Your Name';
        portTitle.textContent = inputTitle.value.trim() || 'Professional Title';
        portBio.textContent = inputBio.value.trim() || 'Your personal story, experience and interests will display here.';

        // Sync Profile Picture
        if (profilePicBase64) {
            portAvatar.src = profilePicBase64;
            portAvatarWrapper.classList.remove('hide');
        } else {
            portAvatarWrapper.classList.add('hide');
        }

        // Sync Skills Badges
        portSkills.innerHTML = '';
        if (skillsList.length > 0) {
            skillsList.forEach(skill => {
                const badge = document.createElement('span');
                badge.className = 'port-skill-badge';
                badge.textContent = skill;
                portSkills.appendChild(badge);
            });
            portSkills.parentElement.classList.remove('hide');
        } else {
            portSkills.parentElement.classList.add('hide');
        }

        // Sync Social Links
        portSocials.innerHTML = '';
        const socials = [
            { id: 'github', url: inputGithub.value.trim(), text: 'GitHub' },
            { id: 'linkedin', url: inputLinkedin.value.trim(), text: 'LinkedIn' },
            { id: 'twitter', url: inputTwitter.value.trim(), text: 'Twitter / X' },
            { id: 'website', url: inputWebsite.value.trim(), text: 'Website' }
        ];

        let hasSocials = false;
        socials.forEach(social => {
            if (social.url) {
                hasSocials = true;
                const link = document.createElement('a');
                link.href = social.url;
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
                link.className = 'port-social-link';
                link.textContent = social.text;
                portSocials.appendChild(link);
            }
        });

        if (hasSocials) {
            portSocials.parentElement.classList.remove('hide');
        } else {
            portSocials.parentElement.classList.add('hide');
        }
    }

    // --- Profile Picture Reader (FileReader API) ---
    function handleImageFile(file) {
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            showToast('Please select a valid image file.', '#ef4444');
            return;
        }

        if (file.size > 2 * 1024 * 1024) { // 2MB Limit
            showToast('Image size exceeds 2MB limit.', '#ef4444');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            profilePicBase64 = e.target.result;

            // Show preview in form
            uploadPreviewImg.src = profilePicBase64;
            uploadPreviewContainer.classList.remove('hide');

            // Sync live preview
            updateLivePreview();
            showToast('Profile image uploaded successfully.');
        };
        reader.readAsDataURL(file);
    }

    // File Input change
    profilePicInput.addEventListener('change', (e) => {
        handleImageFile(e.target.files[0]);
    });

    // Drag and Drop listeners
    ['dragenter', 'dragover'].forEach(eventName => {
        uploadZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            uploadZone.classList.add('dragover');
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        uploadZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            uploadZone.classList.remove('dragover');
        }, false);
    });

    uploadZone.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleImageFile(files[0]);
    });

    // Remove Image Click
    removeImgBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        profilePicInput.value = '';
        profilePicBase64 = '';
        uploadPreviewContainer.classList.add('hide');
        uploadPreviewImg.src = '';
        updateLivePreview();
    });

    // --- Skills Tags Manager ---
    skillTagInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            const skill = skillTagInput.value.trim().replace(/,/g, '');

            if (skill && !skillsList.includes(skill)) {
                addSkillTag(skill);
                skillTagInput.value = '';
            }
        }
    });

    function addSkillTag(skill) {
        skillsList.push(skill);
        renderSkillsFormTags();
        updateLivePreview();
    }

    function renderSkillsFormTags() {
        tagsContainer.innerHTML = '';
        skillsList.forEach((skill, index) => {
            const pill = document.createElement('span');
            pill.className = 'tag-pill';
            pill.innerHTML = `
                ${skill}
                <button type="button" class="remove-tag" data-index="${index}">&times;</button>
            `;
            tagsContainer.appendChild(pill);
        });
    }

    tagsContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('remove-tag')) {
            const index = parseInt(e.target.getAttribute('data-index'), 10);
            skillsList.splice(index, 1);
            renderSkillsFormTags();
            updateLivePreview();
        }
    });

    // --- Trigger Generator Toast ---
    generateBtn.addEventListener('click', () => {
        // Validate form requirements
        if (!inputName.value.trim() || !inputTitle.value.trim() || !inputBio.value.trim()) {
            showToast('Please fill out the basic personal details first.', '#ef4444');
            form.reportValidity();
            return;
        }

        updateLivePreview();
        showToast('Portfolio generated in preview window! ✨');
    });

    // --- Toast Alerts ---
    function showToast(message, color = '#10b981') {
        toast.textContent = message;
        toast.style.backgroundColor = color;
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    // --- Download Engine: Standalone HTML Compiler ---
    downloadBtn.addEventListener('click', () => {
        const nameVal = inputName.value.trim() || 'My Portfolio';
        const titleVal = inputTitle.value.trim() || 'Professional';
        const bioVal = inputBio.value.trim() || '';
        const selectedTheme = themeSelect.value;

        if (!inputName.value.trim() || !inputTitle.value.trim()) {
            showToast('Name and Job Title are required to export.', '#ef4444');
            form.reportValidity();
            return;
        }

        // Generate skills HTML markup
        let skillsHtml = '';
        if (skillsList.length > 0) {
            skillsHtml += `
            <div class="port-section">
                <h2 class="port-sec-title">Skills & Technologies</h2>
                <div class="port-skills">
                    ${skillsList.map(skill => `<span class="port-skill-badge">${skill}</span>`).join('\n                    ')}
                </div>
            </div>`;
        }

        // Generate social links HTML markup
        const socials = [
            { url: inputGithub.value.trim(), text: 'GitHub' },
            { url: inputLinkedin.value.trim(), text: 'LinkedIn' },
            { url: inputTwitter.value.trim(), text: 'Twitter / X' },
            { url: inputWebsite.value.trim(), text: 'Website' }
        ].filter(s => s.url !== '');

        let socialsHtml = '';
        if (socials.length > 0) {
            socialsHtml += `
            <div class="port-section">
                <h2 class="port-sec-title">Connect</h2>
                <div class="port-socials">
                    ${socials.map(s => `<a href="${s.url}" target="_blank" rel="noopener noreferrer" class="port-social-link">${s.text}</a>`).join('\n                    ')}
                </div>
            </div>`;
        }

        // Generate Avatar image tag
        let avatarHtml = '';
        if (profilePicBase64) {
            avatarHtml = `<div class="port-avatar-wrapper"><img src="${profilePicBase64}" alt="${nameVal}" class="port-avatar"></div>`;
        }

        // Compile Theme CSS Stylesheet
        const embeddedCss = compileEmbeddedCss(selectedTheme);

        // Standalone HTML template file
        const htmlTemplate = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${nameVal} | ${titleVal}</title>
    <!-- Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap" rel="stylesheet">
    <style>
        /* --- Base CSS Resets & Setup --- */
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            line-height: 1.5;
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 2rem 1rem;
        }
        .portfolio-layout {
            width: 100%;
            max-width: 800px;
            margin: 0 auto;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 3rem;
            padding: 2rem 0;
        }
        ${embeddedCss}
    </style>
</head>
<body>
    <div class="portfolio-layout">
        <div class="port-hero">
            ${avatarHtml}
            <h1 class="port-name">${nameVal}</h1>
            <p class="port-title">${titleVal}</p>
            <div class="port-divider"></div>
        </div>

        <div class="port-section">
            <h2 class="port-sec-title">About</h2>
            <p class="port-bio">${bioVal.replace(/\n/g, '<br>')}</p>
        </div>

        ${skillsHtml}

        ${socialsHtml}
    </div>
</body>
</html>`;

        // Trigger file download
        const blob = new Blob([htmlTemplate], { type: 'text/html;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${nameVal.toLowerCase().replace(/\s+/g, '-')}-portfolio.html`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        showToast('Portfolio exported as standalone HTML file!');
    });

    // --- Embedded CSS compilation based on theme chosen ---
    function compileEmbeddedCss(theme) {
        if (theme === 'minimal-light') {
            return `
        /* --- Minimal Light Theme CSS --- */
        body {
            background-color: #ffffff;
            color: #111111;
            font-family: 'Playfair Display', serif;
        }
        .port-hero {
            text-align: center;
            display: flex;
            flex-direction: column;
            align-items: center;
        }
        .port-avatar {
            width: 120px;
            height: 120px;
            border-radius: 50%;
            object-fit: cover;
            border: 1.5px solid #111111;
            margin-bottom: 1.5rem;
            filter: grayscale(1);
        }
        .port-name {
            font-size: 3rem;
            font-weight: 700;
            letter-spacing: -1px;
            color: #111111;
            margin-bottom: 0.25rem;
        }
        .port-title {
            font-family: 'Outfit', sans-serif;
            font-size: 1.1rem;
            text-transform: uppercase;
            letter-spacing: 3px;
            color: #666666;
            margin-bottom: 1.5rem;
            font-weight: 500;
        }
        .port-divider {
            width: 80px;
            height: 1px;
            background-color: #111111;
        }
        .port-section {
            width: 100%;
            max-width: 650px;
            border-top: 1px solid #e5e7eb;
            padding-top: 2.5rem;
        }
        .port-sec-title {
            font-family: 'Outfit', sans-serif;
            font-size: 0.85rem;
            text-transform: uppercase;
            letter-spacing: 2px;
            color: #888888;
            margin-bottom: 1.25rem;
            font-weight: 600;
        }
        .port-bio {
            font-size: 1.2rem;
            line-height: 1.8;
            color: #222222;
        }
        .port-skills {
            display: flex;
            flex-wrap: wrap;
            gap: 0.5rem;
        }
        .port-skill-badge {
            font-family: 'Outfit', sans-serif;
            border: 1px solid #111111;
            padding: 0.45rem 1rem;
            font-size: 0.8rem;
            text-transform: uppercase;
            font-weight: 500;
            color: #111111;
            background-color: transparent;
        }
        .port-socials {
            display: flex;
            gap: 1.5rem;
            flex-wrap: wrap;
        }
        .port-social-link {
            font-family: 'Outfit', sans-serif;
            font-size: 0.95rem;
            color: #111111;
            text-decoration: underline;
            font-weight: 500;
            transition: all 0.2s ease;
        }
        .port-social-link:hover {
            color: #777777;
        }`;
        } else if (theme === 'dark-elegant') {
            return `
        /* --- Dark Elegant Theme CSS --- */
        body {
            background-color: #0b0c10;
            color: #c5c6c7;
            font-family: 'Outfit', sans-serif;
        }
        .port-hero {
            text-align: center;
            display: flex;
            flex-direction: column;
            align-items: center;
        }
        .port-avatar {
            width: 130px;
            height: 130px;
            border-radius: 50%;
            object-fit: cover;
            border: 2px solid #66fcf1;
            box-shadow: 0 0 15px rgba(102, 252, 241, 0.25);
            margin-bottom: 1.5rem;
        }
        .port-name {
            font-size: 3.2rem;
            font-weight: 800;
            letter-spacing: -1px;
            color: #ffffff;
            margin-bottom: 0.25rem;
            font-family: 'Playfair Display', serif;
        }
        .port-title {
            font-size: 1.15rem;
            color: #45f3ff;
            letter-spacing: 1px;
            margin-bottom: 1.5rem;
            font-weight: 500;
        }
        .port-divider {
            width: 100px;
            height: 2px;
            background: linear-gradient(90deg, transparent, #66fcf1, transparent);
        }
        .port-section {
            width: 100%;
            max-width: 650px;
            background-color: #1f2833;
            border: 1px solid rgba(255,255,255,0.05);
            padding: 2.5rem;
            border-radius: 12px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.4);
        }
        .port-sec-title {
            font-size: 0.9rem;
            text-transform: uppercase;
            letter-spacing: 2px;
            color: #66fcf1;
            margin-bottom: 1rem;
            font-weight: 700;
        }
        .port-bio {
            font-size: 1.05rem;
            line-height: 1.7;
            color: #c5c6c7;
        }
        .port-skills {
            display: flex;
            flex-wrap: wrap;
            gap: 0.6rem;
        }
        .port-skill-badge {
            background-color: rgba(102, 252, 241, 0.08);
            border: 1px solid rgba(102, 252, 241, 0.3);
            padding: 0.45rem 1rem;
            font-size: 0.8rem;
            border-radius: 6px;
            font-weight: 600;
            color: #66fcf1;
        }
        .port-socials {
            display: flex;
            gap: 1rem;
            flex-wrap: wrap;
        }
        .port-social-link {
            background-color: rgba(255, 255, 255, 0.03);
            border: 1px solid rgba(255, 255, 255, 0.08);
            padding: 0.6rem 1.2rem;
            font-size: 0.85rem;
            border-radius: 6px;
            color: #ffffff;
            text-decoration: none;
            font-weight: 500;
            transition: all 0.3s ease;
        }
        .port-social-link:hover {
            background-color: #66fcf1;
            color: #0b0c10;
            border-color: #66fcf1;
            transform: translateY(-2px);
        }`;
        } else {
            return `
        /* --- Vibrant Gradient Theme CSS --- */
        body {
            background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #311042 100%);
            color: #f1f5f9;
            font-family: 'Outfit', sans-serif;
        }
        .port-hero {
            text-align: center;
            display: flex;
            flex-direction: column;
            align-items: center;
        }
        .port-avatar {
            width: 130px;
            height: 130px;
            border-radius: 50%;
            object-fit: cover;
            border: 3px solid #ff007f;
            box-shadow: 0 0 25px rgba(255, 0, 127, 0.5), 0 0 50px rgba(131, 24, 255, 0.2);
            margin-bottom: 1.5rem;
        }
        .port-name {
            font-size: 3.4rem;
            font-weight: 800;
            letter-spacing: -1.5px;
            background: linear-gradient(90deg, #ff007f, #8318ff, #00f6ff);
            -webkit-background-clip: text;
            background-clip: text;
            -webkit-text-fill-color: transparent;
            margin-bottom: 0.35rem;
        }
        .port-title {
            font-size: 1.25rem;
            color: #00f6ff;
            letter-spacing: 1px;
            margin-bottom: 1.5rem;
            font-weight: 600;
            text-shadow: 0 0 10px rgba(0, 246, 255, 0.2);
        }
        .port-divider {
            width: 120px;
            height: 3px;
            background: linear-gradient(90deg, #ff007f, #8318ff, #00f6ff);
            border-radius: 10px;
        }
        .port-section {
            width: 100%;
            max-width: 650px;
            background: rgba(255, 255, 255, 0.03);
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
            border: 1px solid rgba(255,255,255,0.08);
            padding: 2.5rem;
            border-radius: 20px;
            box-shadow: 0 15px 35px rgba(0,0,0,0.25);
        }
        .port-sec-title {
            font-size: 0.95rem;
            text-transform: uppercase;
            letter-spacing: 2px;
            background: linear-gradient(90deg, #ff007f, #00f6ff);
            -webkit-background-clip: text;
            background-clip: text;
            -webkit-text-fill-color: transparent;
            margin-bottom: 1.25rem;
            font-weight: 800;
        }
        .port-bio {
            font-size: 1.1rem;
            line-height: 1.8;
            color: #e2e8f0;
        }
        .port-skills {
            display: flex;
            flex-wrap: wrap;
            gap: 0.5rem;
        }
        .port-skill-badge {
            background: linear-gradient(135deg, rgba(255,0,127,0.15) 0%, rgba(131,24,255,0.15) 100%);
            border: 1px solid rgba(255,0,127,0.25);
            padding: 0.5rem 1.1rem;
            font-size: 0.8rem;
            border-radius: 50px;
            font-weight: 600;
            color: #ffffff;
            box-shadow: 0 2px 10px rgba(255, 0, 127, 0.1);
        }
        .port-socials {
            display: flex;
            gap: 1rem;
            flex-wrap: wrap;
        }
        .port-social-link {
            background: linear-gradient(135deg, #ff007f 0%, #8318ff 100%);
            padding: 0.6rem 1.3rem;
            font-size: 0.85rem;
            border-radius: 50px;
            color: #ffffff;
            text-decoration: none;
            font-weight: 600;
            box-shadow: 0 4px 15px rgba(131, 24, 255, 0.3);
            transition: all 0.3s ease;
        }
        .port-social-link:hover {
            transform: translateY(-3px) scale(1.02);
            box-shadow: 0 8px 25px rgba(255, 0, 127, 0.45);
        }`;
        }
    }

    // Initialize Default View State
    updateThemeClass();
    updateLivePreview();
});
