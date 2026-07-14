document.addEventListener('DOMContentLoaded', () => {
    const viewer = document.getElementById('ar-viewer');
    const projectSelect = document.getElementById('project-select');
    const customFileGroup = document.getElementById('custom-file-group');
    const glbInput = document.getElementById('glb-file-input');
    const usdzInput = document.getElementById('usdz-file-input');
    const tabButtons = document.querySelectorAll('.tab-btn');
    const arPrompt = document.getElementById('ar-prompt');
    const qrImage = document.getElementById('qr-image');
    const qrPanel = document.getElementById('qr-panel');

    // Database of pre-loaded projects and their layer models
    const projects = {
        playground_a: {
            name: 'Dětské hřiště "Parková"',
            full: { glb: 'models/playground_a_full.glb', usdz: 'models/playground_a_full.usdz' },
            epdm: { glb: 'models/playground_a_epdm.glb', usdz: 'models/playground_a_epdm.usdz' },
            structure: { glb: 'models/playground_a_structure.glb', usdz: 'models/playground_a_structure.usdz' }
        },
        playground_b: {
            name: 'Hřiště "Školní"',
            full: { glb: 'models/playground_b_full.glb', usdz: 'models/playground_b_full.usdz' },
            epdm: { glb: 'models/playground_b_epdm.glb', usdz: 'models/playground_b_epdm.usdz' },
            structure: { glb: 'models/playground_b_structure.glb', usdz: 'models/playground_b_structure.usdz' }
        },
        playground_custom: {
            name: 'Vlastní nahraný projekt',
            full: { glb: '', usdz: '' },
            epdm: { glb: '', usdz: '' },
            structure: { glb: '', usdz: '' }
        }
    };

    let activeProject = 'playground_a';
    let activeLayer = 'full'; // 'full', 'epdm', 'structure'

    // Custom loaded object URLs (to free memory when re-uploaded)
    let customGlbUrl = null;
    let customUsdzUrl = null;

    // 1. Detect Device & Generate QR Code for Desktop
    const initQRAndPlatform = () => {
        const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
        
        if (!isMobile) {
            // Show QR panel on desktop
            if (qrPanel) qrPanel.classList.remove('hidden');
            
            // Check if there is an ?ip= query parameter (from our start_server.bat)
            const urlParams = new URLSearchParams(window.location.search);
            const ipParam = urlParams.get('ip');
            
            let targetUrl = window.location.href;
            
            if (ipParam) {
                // If IP parameter is supplied, reconstruct URL with local network IP
                const port = window.location.port ? `:${window.location.port}` : '';
                targetUrl = `${window.location.protocol}//${ipParam}${port}${window.location.pathname}`;
            }

            if (window.location.protocol === 'file:') {
                // If user opened file:/// directly, show warning inside QR panel
                const qrText = document.querySelector('.qr-text');
                const qrContainer = document.querySelector('.qr-container');
                
                if (qrText) {
                    qrText.innerHTML = '<span style="color: var(--accent-orange); font-weight: 600;">Otevřeno jako lokální soubor!</span><br>Mobilní telefon se nemůže připojit k lokálnímu souboru na vašem PC. Spusťte prosím <strong>start_server.bat</strong> v adresáři projektu a otevřete zobrazenou adresu.';
                }
                if (qrContainer) {
                    qrContainer.style.background = 'rgba(255, 159, 28, 0.1)';
                    qrContainer.style.border = '1px solid var(--accent-orange)';
                    qrContainer.innerHTML = '<div style="padding: 1rem; color: var(--accent-orange); font-size: 0.9rem; font-weight: 500;">Spusťte start_server.bat</div>';
                }
            } else {
                // Generate QR code using the server URL (network-accessible if served over IP)
                if (qrImage) {
                    qrImage.src = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(targetUrl)}`;
                }
            }
        } else {
            // Hide QR panel on mobile/tablet
            if (qrPanel) qrPanel.classList.add('hidden');
        }
    };

    // 2. Update Model Viewer Sources
    const updateModelSources = () => {
        if (activeProject === 'playground_custom') {
            // Use custom uploaded files if present
            if (customGlbUrl) viewer.setAttribute('src', customGlbUrl);
            if (customUsdzUrl) viewer.setAttribute('ios-src', customUsdzUrl);
            return;
        }

        const projectData = projects[activeProject];
        const layerData = projectData[activeLayer];

        // Apply sources to <model-viewer>
        if (layerData.glb) {
            viewer.setAttribute('src', layerData.glb);
        } else {
            viewer.removeAttribute('src');
        }

        if (layerData.usdz) {
            viewer.setAttribute('ios-src', layerData.usdz);
        } else {
            viewer.removeAttribute('ios-src');
        }

        console.log(`Zdroje aktualizovány na projekt: ${activeProject}, vrstva: ${activeLayer}`);
    };

    // 3. Project Selector Event
    projectSelect.addEventListener('change', (e) => {
        activeProject = e.target.value;

        if (activeProject === 'playground_custom') {
            // Show file upload fields for custom models
            customFileGroup.classList.remove('hidden');
        } else {
            // Hide file upload fields
            customFileGroup.classList.add('hidden');
        }

        updateModelSources();
    });

    // 4. Tab Layer Selector Event
    tabButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Remove active class from other buttons
            tabButtons.forEach(b => b.classList.remove('active'));
            
            // Add active class to clicked button
            const targetBtn = e.currentTarget;
            targetBtn.classList.add('active');

            activeLayer = targetBtn.dataset.layer;
            updateModelSources();
        });
    });

    // 5. Handling Custom GLB File Upload
    glbInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Revoke old URL to avoid memory leak
        if (customGlbUrl) URL.revokeObjectURL(customGlbUrl);

        // Create virtual object URL
        customGlbUrl = URL.createObjectURL(file);
        
        if (activeProject === 'playground_custom') {
            updateModelSources();
        }
    });

    // 6. Handling Custom USDZ File Upload
    usdzInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (customUsdzUrl) URL.revokeObjectURL(customUsdzUrl);

        customUsdzUrl = URL.createObjectURL(file);

        if (activeProject === 'playground_custom') {
            updateModelSources();
        }
    });

    // 7. AR Status Hand Prompt Management
    // Shows user a prompt to scan the floor when entering AR mode
    viewer.addEventListener('ar-status', (event) => {
        const status = event.detail.status;
        console.log(`AR Status changed: ${status}`);

        if (status === 'session-started') {
            // User entered AR, show "Scan the ground" overlay
            arPrompt.style.opacity = '1';
        } else if (status === 'object-placed') {
            // Model placed on detected ground plane, hide prompt
            arPrompt.style.opacity = '0';
        } else if (status === 'not-presenting') {
            // User exited AR, hide prompt
            arPrompt.style.opacity = '0';
        }
    });

    // Initialize Page
    initQRAndPlatform();
    updateModelSources();
});
