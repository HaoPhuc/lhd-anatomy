// Public evidence for LHD. A drawing choice is never a measured machine dimension.
(function (root) {
  const G = 'https://www-lhd.nifs.ac.jp/pub/pdf/LHD_Guide/';
  const sources = {
    section: ['NIFS section drawing', 'Dimension of LHD, vertical section, drawing O#01-003C-025', 'NIFS', G + '2-1_Dimension_of_LHD.pdf', '2009-02-10', 'Radii, heights and port bores printed in millimetres. The outlines of the vessel, coil cases, shell and cryostat were read off the same drawing.'],
    plan: ['NIFS plan drawing', 'Dimension of LHD, midplane, drawing O#01-003E-018', 'NIFS', G + '2-2_Dimension_of_LHD.pdf', '2011-12-14', 'Names and angles of the outer, inner and tangential ports, and the axes of the tangential ports.'],
    ports: ['NIFS port drawings', 'O, T and I port arrangement, 15th cycle, 8 sheets', 'NIFS', G + '3-OT_Port_Arrangement.pdf', '2012-01', 'What each port was used for, the slanted openings of the outer ports, and the outside of the cryostat.'],
    law: ['Winding law', 'Effect of the Pitch Modulation of Helical Coils on the Core Plasma Performance of the LHD-Type Helical Fusion Reactor, equations 1 to 3', 'T. Goto et al., Plasma and Fusion Research 16, 1405085', 'https://www.jspf.or.jp/PFR/PDF2021/pfr2021_16-1405085.pdf', '2021', 'The curve followed by the centre of each helical coil, with l = 2, m = 10 and α = 0.1.'],
    coils: ['Helical coil paper', 'Development and fabrication of helical coils for LHD', 'S. Imagawa, TEION KOGAKU 32 (11), 553', 'https://www.jstage.jst.go.jp/article/jcsj1966/32/11/32_11_553/_pdf', '1997', 'Table 2 and Fig. 1: turns, conductor size, currents, field, coil can and support arms. In Japanese, figures labelled in English.'],
    wind: ['Winding paper', 'Design and construction of helical coils for LHD, Fusion Engineering and Design 41, 253', 'S. Imagawa et al.', 'https://ncsx.pppl.gov/NCSX_Engineering/StellaratorInfo/LHD/Imagawa.pdf', '1998', 'Pages 256 and 257: winding on site into the steel cans from January 1995 to May 1996, 20 layers, and the order of assembly.'],
    guide: ['Helical coil guide', 'LHD guide: superconducting helical coils', 'S. Imagawa et al., NIFS', G + 'main_body/SC_Coil.pdf', 'Undated, after 2013', 'Table 1: operating current limits, stored energy, turns and joints. Fig. 1 names the three blocks.'],
    pf: ['Poloidal coil paper', 'Development and fabrication of poloidal coils for LHD', 'K. Takahata, TEION KOGAKU 32 (11), 573', 'https://www.jstage.jst.go.jp/article/jcsj1966/32/11/32_11_573/_pdf', '1997', 'Table 1: diameters, heights, turns, currents and weights of the three coil pairs.'],
    mito: ['Coil slides', 'Development of Forced-Flow Cooled Superconducting Poloidal Coils for Large Helical Device, workshop slides, page 5 of the file', 'T. Mito, NIFS', 'https://indico.cern.ch/event/1108366/contributions/4662703/attachments/2368232/4044342/VBC-1993-06_Mito.pdf', '1993', 'Radial width of each poloidal coil. These are design values, and later papers changed the outer coil.'],
    support: ['Support structure paper', 'Cryogenic Structural Material and Design of Support Structures for the Large Helical Device', 'A. Nishimura, S. Imagawa, H. Tamura, TEION KOGAKU 32 (11), 586', 'https://www.jstage.jst.go.jp/article/jcsj1966/32/11/32_11_586/_pdf', '1997', 'The welded shell, its ten sectors and two halves, the coil arms and the folded posts.'],
    overview: ['LHD overview', 'Overview of the Large Helical Device project, paper OV1/4', 'A. Iiyoshi et al., IAEA Fusion Energy Conference', 'https://www-pub.iaea.org/MTCD/Publications/PDF/csp_001c/pdf/ov1_4.pdf', '1998', 'Machine parameters, the cryostat and shell table in Fig. 2, and first plasma on 31 March 1998.'],
    vessel: ['Project paper', 'Overview of LHD project', 'M. Fujiwara et al., JPFR Series 1, 52', 'https://www.jspf.or.jp/JPFRS/PDF/Vol1/jpfrs1998_01-057.pdf', '1998', 'Page 3: vessel wall, first wall, volume and surface.'],
    div: ['Divertor report', 'Closed helical divertor, NIFS annual report 2012–2013, page 7', 'NIFS', 'https://www.nifs.ac.jp/report/annrep13/pdf/007.pdf', '2013', 'Graphite targets on cooled steel pipes, and which sections were closed and pumped.'],
    legs: ['Edge plasma paper', 'Investigation of the Helical Divertor Function and the Future Plan of a Closed Divertor for Efficient Particle Control in the LHD Plasma Periphery', 'M. Shoji et al., Fusion Science and Technology 58, 208', 'https://nifs-repository.repo.nii.ac.jp/record/10944/files/Fusion.Sci.Techn_%2058_pp208.pdf', '2010', 'The four divertor legs, the ragged edge layer and how the axis position changes them.'],
    fec10: ['2010 overview', 'Overview of Results from the Large Helical Device, paper OV/2-5', 'H. Yamada et al., IAEA Fusion Energy Conference', 'https://www-pub.iaea.org/MTCD/meetings/PDFplus/2010/cn180/cn180_papers/ov_2-5.pdf', '2010', 'Rotational transform at an axis of 3.6 m, and the 0.77 GJ of stored magnetic energy.'],
    nbi: ['Beam guide', 'LHD technical guide: neutral beam injection, table 1 and fig. 1', 'K. Nagaoka et al., NIFS', G + 'heating_devices/NBI.pdf', '2020', 'Five injectors with port, direction, energy and power.'],
    ech: ['Microwave guide', 'LHD technical guide: electron cyclotron heating', 'S. Kubo et al., NIFS', G + 'heating_devices/ECH.pdf', '2020', 'Gyrotrons, their frequencies and the ports of the launchers.'],
    icrf: ['Radio-wave guide', 'LHD technical guide: ion cyclotron heating', 'T. Seki et al., NIFS', G + 'heating_devices/ICRF.pdf', '2020', 'The HAS and FAIT antennas, their ports and the frequency.'],
    page: ['LHD project page', 'LHD project', 'NIFS', 'https://www-lhd.nifs.ac.jp/pub/LHD_Project_en.html', 'Undated', 'Overall size, weight, plasma size, field and heating power.'],
    best: ['LHD plasma parameters', 'Plasma parameters achieved on LHD', 'NIFS', 'https://www-lhd.nifs.ac.jp/pub/parameters_en.html', 'Undated', 'Best temperature, density, beta and pulse length. Each comes from a different discharge.'],
    end: ['Completion notice', 'With gratitude: completion of the LHD experiment', 'H. Yamada, NIFS', 'https://www-lhd.nifs.ac.jp/pub/fin_20251225_en.html', '2025-12-25', 'The experimental programme has ended.'],
    store: ['NIFS annual report', 'Platform management office, annual report 2024–2025, page 81', 'NIFS', 'https://www.nifs.ac.jp/report/annrep25/pdf/081.pdf', '2025', 'LHD is to be shut down and stored. About 3,000 carbon tiles were replaced in the vessel.'],
    fil: ['Coil filaments and boundary', 'FOCUS code, examples/lhd: coils.lhd and plasma.boundary', 'Princeton Plasma Physics Laboratory', 'https://github.com/PrincetonUniversity/FOCUS/tree/e4bb49b0632c650e326616912e274feb7781a60d/examples/lhd', '2017', 'Coil currents used for the traced surface. Its plasma boundary was only used for comparison. Nothing was copied from it.'],
    axis: ['LHD-like coil set', 'simsopt configurations, entry lhd_like', 'simsopt developers', 'https://github.com/hiddenSymmetries/simsopt/blob/master/src/simsopt/configs/zoo.py', 'Read 2026-12-24', 'States that these filaments and currents put the magnetic axis at 3.6 m.'],
    w7x: ['Wendelstein 7-X page', 'Wendelstein 7-X', 'Max Planck Institute for Plasma Physics', 'https://www.ipp.mpg.de/w7x', 'Undated', 'States that 50 non-planar superconducting coils produce the field of W7-X. Used only to compare the two machines.'],
    lawson: ['Triple products, 2025', 'Continuing progress toward fusion energy breakeven and gain as measured against the Lawson criteria', 'S. E. Wurzel and S. C. Hsu', 'https://arxiv.org/abs/2505.03834', '2025', 'Table II, page 7: LHD and W7-X. Table I, page 6: JET and TFTR.'],
    lawson0: ['Triple products, 2022', 'Progress toward fusion energy breakeven and gain as measured against the Lawson criterion', 'S. E. Wurzel and S. C. Hsu', 'https://arxiv.org/abs/2105.10954', '2022', 'The method, and the same LHD row in table VI. It names Komori et al., 2010, as the origin.'],
    current: ['Subcooling report', 'Achievement of High Availability in Long-term Operation and Upgrading Plan of the LHD Superconducting System, NIFS-864', 'S. Imagawa et al., NIFS', 'https://www.nifs.ac.jp/report/NIFS-864.pdf', '2006', 'The current reached in tests, and why the design current was not reached.'],
    eng: ['Engineering summary', 'Progress summary of LHD engineering design and construction, paper FT2/1', 'O. Motojima et al., IAEA Fusion Energy Conference', 'https://www-pub.iaea.org/MTCD/Publications/PDF/csp_001c/pdf/ft2_1.pdf', '1998', 'Table 2 gives 50 t for each outer coil. The text gives a cold mass of 850 t. Both differ from other papers.'],
  };
  const S = {}; Object.keys(sources).forEach((k, i) => { S[k] = 'S' + (i + 1); });
  const SOURCES = Object.values(sources).map(([short, title, who, url, date, gives], i) => ({ id: 'S' + (i + 1), short, title, who, url, date, gives, accessed: '2026-12-24', ...([S.lawson, S.lawson0, S.w7x].includes('S' + (i + 1)) ? { background: true } : {}) }));
  const GROUPS = [{ id: 'inside', name: 'Plasma and exhaust' }, { id: 'field', name: 'Magnets' }, { id: 'boundary', name: 'Vessels and structure' }, { id: 'heat', name: 'Heating' }];
  const a = 'assumed', d = 'derived', u = 'awaiting', fig = [S.section, a];
  const PARTS = [], SUBMAP = {}, SUBDOCS = {};
  function part(id, name, group, count, color, what, specs, know, basis = 'spec', countNote) { PARTS.push({ id, name, group, count, color, what, specs, know, basis, connects: [], ...(countNote ? { countNote } : {}) }); }
  function sheet(id, sub, rows, note, key = id + '|' + sub) { SUBMAP[id + '|' + sub] = key; SUBDOCS[key] = { title: sub, rows, note }; }

  part('plasma', 'Plasma', 'inside', 1, '#a86be0', 'The hot, electrically charged gas has a flattened cross-section. It turns five times the short way round in one trip the long way round, in step with the helical coils.', [
    ['Configuration drawn', 'Magnetic axis at 3.60 m', S.axis], ['Major radius, coil centre', '3.9 m', [S.page, S.overview]], ['Minor radius', '0.6 m on the project page, 0.65 m in 1998', [S.page, S.overview]],
    ['Plasma volume', '30 m³', S.page], ['Field periods', '10', S.law], ['Rotational transform', '0.3 at the centre, 1.4 at the edge', S.fec10], ['Boundary drawn', 'Traced from the coils, approximate', d], ['Highest ion temperature', '120 million °C at 1.3 × 10¹⁹ m⁻³', S.best], ['Highest density', '1.2 × 10²¹ m⁻³, at 3 million °C', S.best], ['First plasma', '31 March 1998', S.overview], ['Experiments ended', '25 December 2025', S.end],
  ], 'We traced field lines from the published coils in a vacuum. The drawn surface is the last smooth one. A real plasma adds pressure, which shifts it, and has a ragged edge layer that is not drawn. The violet colour is an illustration.');
  sheet('plasma', 'Plasma boundary', [
    ['Method', 'Vacuum field lines followed around the coils', d], ['Coil radius in the trace', '1.000 m, as in the filament file. The coils are drawn at 0.975 m', S.fil], ['Axis found', 'Average radius 3.59 m', d], ['At the coil crossing the midplane', '0.92 m wide, 1.96 m high', d], ['Half a field period on', '1.93 m wide, 0.95 m high', d], ['Published boundary for comparison', '0.89 × 1.86 m and 1.81 × 0.93 m', [S.fil, d]], ['Pressure and plasma current', 'Not included', a],
  ], 'The published boundary comes from another code and is slightly smaller. Its file does not say which plasma pressure it assumes.');

  part('divertor', 'Helical divertor', 'inside', 10, '#364e69', 'Particles that escape the plasma run along four legs and hit rows of graphite tiles. The rows spiral around the vessel beside the helical coils.', [
    ['Divertor legs', '4', S.legs], ['Target material', 'Isotropic graphite', S.div], ['Cooling', 'Water in steel pipes', S.div], ['Closed and pumped sections', '6 of 10 in 2012, inboard side', S.div], ['Carbon tiles in the vessel', 'About 3,000, all kinds', S.store], ['Tile rows drawn', '4, one beside each coil flank', a], ['Tile size', null, u],
  ], 'The drawing shows the open divertor. The closed version added a graphite dome, baffles and cold pumps on the inboard side.', 'assumed');
  sheet('divertor', 'Graphite tiles', [['Grade', 'IG-430U', S.div], ['Drawn size', '106 × 240 × 22 mm', a], ['Fixing', 'Bolted around a cooled steel pipe', S.div]], 'The number of tiles drawn does not match the machine.');
  sheet('divertor', 'Heat sinks', [['Pipe material', 'Stainless steel', S.div], ['Shape drawn', 'Simplified block', a]], 'The cooling pipes and their connections are omitted.');

  part('helical', 'Helical coils', 'field', 2, '#b8642f', 'Two superconducting coils wind around the vessel like the stripes on a candy cane bent into a ring. Each is one closed loop. Together they make almost the whole magnetic cage.', [
    ['Coils', '2, continuous', [S.law, S.overview]], ['Coil loops, l', '2', S.law], ['Field periods, m', '10', S.law], ['Turns the short way per turn the long way', '10 ÷ 2 = 5', d], ['Major radius', '3.9 m', [S.coils, S.guide]], ['Minor radius', '0.975 m', [S.coils, S.guide]], ['Pitch modulation α', '0.1', S.law],
    ['Pitch parameter', '(10 ÷ 2) × 0.975 ÷ 3.9 = 1.25', d], ['Turns per coil', '450', S.coils], ['Conductor', 'Niobium–titanium with aluminium', S.current], ['Field at the plasma', '3 T, specification', S.page], ['Weight per coil', '120 t', S.overview], ['Wound on site', 'January 1995 to May 1996', S.wind], ['Limit in operation', '11.0 kA at 4.4 K, 11.6 kA at 3.9 K', S.guide],
  ], 'W7-X uses 50 separate bent coils. LHD needs only these two. They were wound on site, straight into their steel cans, because they are too large for the road. Each loop runs around the whole ring, so neither can be lifted off, and in Explode both stay in the centre. Copper and teal only tell the two coils apart.');
  sheet('helical', 'Coil can', [['Winding law', 'θ = −(5φ + 0.1 sin 5φ)', S.law], ['Path', 'R = 3.9 + 0.975 cos θ, z = 0.975 sin θ', S.law], ['Second coil', 'Half a turn of θ away', d], ['Material', 'SUS316 stainless steel', S.support], ['Outer width', '639 mm', S.coils], ['Side wall', '52.5 mm at the top weld', S.support], ['Can depth', 'Read from the drawing, about 0.5 m', fig]], 'The can holds a bath of liquid helium around the winding.');
  sheet('helical', 'Top cover', [['Thickness', '104 mm', S.support], ['Weld beads', 'Illustrative', a]], 'The covers were welded on after winding. Then the coils were set into the shell.');

  part('section', 'Helical coil, opened', 'field', 1, '#cc6637', 'A short length of coil H1 is opened so that you can see how it is built. The 450 turns lie in three blocks inside a steel can.', [
    ['Turns', '3 × 150 = 450', S.coils], ['Layers', '20', S.wind], ['Conductor', '12.5 × 18.0 mm', S.coils], ['Design current', '13.0 kA, 5.85 MA per coil', [S.coils, S.overview]], ['Highest current reached by 2006', '11.67 kA, average of the blocks', S.current], ['Magnetic energy, highest operated', '0.77 GJ', S.fec10], ['Cooling', 'Pool of liquid helium', S.guide], ['Conductor joints', '32', S.guide], ['Length opened', 'About 1.1 m, drawing choice', a],
  ], 'The opening exists only in this drawing. The real coil has no removable length. The design current was not reached because warm spots could spread through the winding at around 11 kA.', 'spec');
  sheet('section', 'Coil can', [['Material', 'SUS316 stainless steel', S.support], ['Side wall', '52.5 mm', S.support], ['Bottom drawn', '50 mm', a]], 'The rounded bottom faces the plasma.');
  sheet('section', 'Block H-I', [['Turns', '150', S.coils], ['Layers drawn', '8, getting narrower towards the plasma', a], ['Inner radius of the winding', 'About 0.80 m, read from a figure', [S.coils, a]]], 'I stands for inner. The number of layers in each block was not found. The drawing splits 20 layers so that every block has 150 turns.');
  sheet('section', 'Block H-M', [['Turns', '150', S.coils], ['Layers drawn', '6 × 25', a]], 'M stands for middle.');
  sheet('section', 'Block H-O', [['Turns', '150', S.coils], ['Layers drawn', '6 × 25', a], ['Outer radius of the winding', 'About 1.13 m, read from a figure', [S.coils, a]]], 'O stands for outer. The three blocks can carry different currents, which changes the effective coil radius.');
  sheet('section', 'Top cover', [['Thickness', '104 mm', S.support]], 'The cover sits on the side away from the plasma.');

  const pf = (id, name, what, rows, know) => { part('pf' + id, name, 'field', 2, id === 'IS' ? '#ce8047' : '#eca049', what, rows, know); sheet('pf' + id, 'Winding pack', [['Conductor', 'Niobium–titanium cable in a steel conduit', S.pf], ['Pancakes', '16', S.pf], ['Cooling', 'Forced flow of helium at 4.5 K', S.pf], ['Coil height', { IV: '0.47 m', IS: '0.47 m', OV: '0.54 m' }[id], S.pf], ['Coil width', { IV: '368 mm', IS: '320 mm', OV: '292 mm' }[id] + ', design of 1993', S.mito]], 'Each layer in the drawing is a pair of flat spirals of conductor. The turns inside it are not drawn.'); };
  pf('IV', 'Inner vertical coils', 'Two plain rings near the machine axis. With the other poloidal coils they hold the plasma at the right radius.', [['Radius', '1.80 m', [S.section, S.pf]], ['Height', '±0.80 m', S.section], ['Turns per coil', '240', S.pf], ['Rated current', '20.8 kA', S.pf], ['Weight per coil', '16 t', S.pf]], 'Unlike the helical coils, these are flat rings that could be made separately and lowered into place.');
  pf('IS', 'Inner shaping coils', 'Two plain rings above and below the inner part of the shell. They adjust the plasma shape.', [['Radius', '2.82 m', [S.section, S.pf]], ['Height', '±2.00 m', S.section], ['Turns per coil', '208', S.pf], ['Rated current', '21.6 kA', S.pf], ['Weight per coil', '25 t', S.pf]], 'Changing the currents in the three pairs moves the magnetic axis inwards or outwards.');
  pf('OV', 'Outer vertical coils', 'The two largest rings. Together with the other pairs they set where the plasma sits.', [['Radius', '5.55 m', [S.section, S.pf]], ['Height', '±1.55 m', S.section], ['Turns per coil', '144', S.pf], ['Rated current', '31.3 kA', S.pf], ['Weight per coil', '45 t, or 50 t in another paper', [S.pf, S.eng]]], 'The width of the winding comes from an earlier design with a radius of 5.65 m, so treat it as approximate. That design gives a height of 0.52 m, the finished coil has 0.54 m.');

  part('vessel', 'Vacuum vessel', 'boundary', 10, '#939eaf', 'The twisted steel chamber follows the plasma. Two deep grooves run around it, and the helical coils lie in them.', [
    ['Wall', '15 mm stainless steel', S.vessel], ['First wall', '10 mm steel plates, water-cooled', S.vessel], ['Volume', '200 m³, stated in 1997', S.vessel], ['Inner surface', '730 m²', S.vessel], ['Height at an outer port', '1.727 m outboard, 1.122 m inboard', S.section], ['Width between the coils', '1.260 m', S.section], ['Largest circle', '3.2 m across', S.section], ['Wall shape between the two drawn sections', 'Interpolated', a],
  ], 'The wall outline was read from two sections of a NIFS drawing. Between them the model blends the shapes in step with the coils. The ten sectors are a drawing division. Without its ports the drawn chamber holds about 120 m³, less than the published volume. The source does not say what its figure includes.');
  sheet('vessel', 'Vessel wall', [['Thickness', '15 mm', S.vessel], ['Two sections', 'Read from the drawing, about ±2 cm', fig], ['Sector joints', 'Drawing division', a]], 'The grooves leave a gap to the coil can for the thermal shield, which is not drawn.');

  part('ports', 'Ports', 'boundary', 40, '#657889', 'Openings between the coils give access to the plasma.', [
    ['Outer ports, O', '10', S.plan], ['Upper and lower ports, U and L', '10 + 10', S.ports], ['Inner ports, I', '6', S.plan], ['Tangential ports, T', '4', S.plan], ['Total drawn', '10 + 20 + 6 + 4 = 40', d], ['Outer port bore', '2.0 m at the cryostat', S.section], ['Lower port duct', '1.36 m', S.section], ['Flange joint hardware', null, u],
  ], 'The published count of 95 ports belongs to the outer cryostat. Port names follow the NIFS drawings, which number them clockwise from above.');
  sheet('ports', 'Port duct', [['Openings of the outer ports', 'Slanted, between the coils', S.ports], ['Opening size', 'Read from the drawings', fig], ['Bellows', 'Not drawn', a]], 'The slant of the openings shows which way the coils wind.');
  sheet('ports', 'Port flange', [['Shape', 'Plain blank plate', a], ['Bolts and seal', null, u]], 'Real flanges carry windows, probes and pipes.');

  part('shell', 'Support shell', 'boundary', 20, '#d6d9df', 'A thick steel shell around the coils takes up the magnetic forces. Arms connect it to the helical coils, and ribs hold the poloidal coils.', [
    ['Thickness', '100 mm', [S.overview, S.support]], ['Material', 'SUS316 stainless steel', S.support], ['Weight', '390 t, or about 400 t', [S.overview, S.support]], ['Built from', '10 sectors, upper and lower halves', S.support], ['Drawn radius', '1.75 to 1.85 m, read from the drawing', fig],
  ], 'The openings in the drawing follow the ports with a small clearance. The seams between sectors sit at the upper ports, which is a drawing choice.');
  sheet('shell', 'Shell wall', [['Thickness', '100 mm', S.support], ['Openings', 'Port outline plus 7 cm', a]], 'The shell is cold, like the coils it supports.');
  sheet('shell', 'Coil arms', [['Thickness', '100 mm', S.coils], ['Width over both arms', '639 mm', S.coils], ['Drawn as', 'Two continuous walls', a]], 'The arms carry the outward push of the helical coils to the shell.');
  sheet('shell', 'Poloidal coil ribs', [['Plate thickness', '40 mm', S.pf], ['Positions', '10 around each coil', S.pf], ['Plates drawn', '2 at each position', a], ['Outline', 'Simplified', a]], 'Each poloidal coil is held at ten places.');

  part('posts', 'Support posts', 'boundary', 10, '#6f7f92', 'Ten posts carry the cold magnets on the warm base. They are folded, which makes the path for heat longer.', [
    ['Posts', '10, every 36°', S.support], ['Size', '700 × 820 mm, 1150 mm high', S.support], ['Load', '822 t, or 850 t in another paper', [S.overview, S.eng]], ['Heat leak', '30 W to the 4 K parts', S.overview], ['Radius of the post circle', '4.3 m, read from the drawing', fig],
  ], 'The magnets shrink as they cool. The posts bend to follow.');
  sheet('posts', 'Head and foot', [['Shape', 'Simplified', a]], 'The foot stands on the base plate of the cryostat.');
  sheet('posts', 'Carbon-fibre plates', [['Material', 'Carbon-fibre composite', S.support], ['Number of plates drawn', '7', a]], 'Carbon fibre is strong and conducts little heat.');
  sheet('posts', 'Folded steel plates', [['Material', 'SUS316 stainless steel', S.support], ['Shape', 'Simplified', a]], 'A shield at 80 K is attached between the plates in the real post. It is not drawn.');

  part('outerVessel', 'Outer cryostat', 'boundary', 3, '#637b96', 'This large vacuum tank keeps heat away from the cold coils. The drawing leaves the front open in every view so that you can see inside.', [
    ['Outer diameter', '13.5 m', [S.section, S.overview]], ['Height', '8.8 m to the dome, 9.1 m overall', [S.section, S.page]], ['Walls', '50 and 100 mm', S.overview], ['Material', 'SUS304 stainless steel', S.overview], ['Ports', '95', S.overview], ['Volume', '580 m³ in one paper, 900 m³ in another', [S.overview, S.vessel]], ['Total weight of the machine', 'About 1,500 t', S.page], ['Front opening', '80°, drawing choice', a],
  ], 'The real tank is closed all the way round. Only the openings for the drawn plasma ports are shown.');
  sheet('outerVessel', 'Dome', [['Top', '6.6 m above the underside of the base plate', S.section], ['Curve', 'Ellipse fitted to the drawing', fig]], 'The upper ports pass through the dome.');
  sheet('outerVessel', 'Side wall', [['Outer radius', '6.75 m', S.section], ['Thickness', '50 mm', S.section]], 'The bore for each outer port follows the port drawing.');
  sheet('outerVessel', 'Inner bore', [['Radius', '1.14 m', S.section]], 'The inner ports open into this central well.');
  sheet('outerVessel', 'Main flange', [['Height', 'About 1.55 m above the midplane', fig], ['Joint hardware', null, u]], 'The dome and the lower tank meet here.');
  sheet('outerVessel', 'Base plate', [['Thickness', '100 mm', S.section], ['Weight of the base', '200 t', S.overview]], 'The support posts stand on this plate.');
  sheet('outerVessel', 'Base structure', [['Midplane above the floor', '5.5 m', S.section], ['Frames drawn', '10 pairs, simplified', a]], 'The frames carry the whole machine.');

  part('nbi', 'Neutral beam injectors', 'heat', 5, '#aa8045', 'Beams of fast neutral atoms cross the magnetic field and heat the plasma. Three beams run along the ring and two point across it.', [
    ['Injectors', '5', S.nbi], ['Tangential', 'Ports 1-T, 10-T and 7-T', S.nbi], ['Perpendicular', 'Port 5-O, and 1-O or 10-O', [S.nbi, S.ports]], ['Power in hydrogen', '6 + 5 + 5 + 6 + 6 MW', S.nbi], ['Energy, tangential', '180 to 190 keV in hydrogen', S.nbi], ['Energy, perpendicular', '40 keV in hydrogen, 60 and 80 keV in deuterium', S.nbi], ['Distance of the beam axis from the machine axis', 'About 3.70 m, read from the drawing', [S.plan, a]], ['Size of the injectors', 'Shortened, schematic', a],
  ], 'The guide prints port 10-O for injector 5 but draws it at 1-O. The port drawing shows a beam opening at 1-O, so the model uses 1-O.');
  sheet('nbi', 'Beam duct', [['Route', 'Along the port axis', S.plan], ['Bore drawn', '0.74 m', a]], 'The duct joins the injector to the vacuum vessel.');
  sheet('nbi', 'Beam tank', [['Drawn length', '2.0 m, shortened', a], ['Real layout', null, u]], 'Inside, a gas cell turns fast ions into neutral atoms. Magnets remove the ions that are left.');
  sheet('nbi', 'Ion sources', [['Tangential injectors', 'Negative ions', S.nbi], ['Perpendicular injectors', 'Positive ions', S.nbi], ['Sources drawn', '2 per injector', a]], 'Negative ions stay easy to neutralise at high energy.');
  sheet('nbi', 'Stand', [['Shape', 'Illustrative', a]], 'The stand only shows how high the beam line is above the floor.');

  part('ech', 'Microwave launchers', 'heat', 3, '#c98a3a', 'Microwaves travel down metal tubes and reflect from mirrors into the plasma. They heat the electrons.', [
    ['Gyrotrons', '6', S.ech], ['Frequencies', '2 × 77, 2 × 154, 1 × 154/116 and 1 × 56 GHz', S.ech], ['Launchers', '4 at port 2-O, 1 at 5.5-U and 1 at 1.5-U', S.ech], ['Bore of the waveguides', '88.9 mm', S.ech], ['Mirror sizes', null, u],
  ], 'A gyrotron is a powerful microwave source. All six stand outside this drawing.', 'assumed');
  sheet('ech', 'Waveguides', [['Bore', '88.9 mm, corrugated', S.ech], ['Wall and joints drawn', 'Illustrative', a]], 'Only the last few metres are drawn.');
  sheet('ech', 'Steering mirrors', [['Shape', 'Schematic discs', a]], 'Tilting the mirror chooses where the beam meets the plasma.');
  sheet('ech', 'Mirror arms', [['Shape', 'Illustrative', a]], 'They stand for the mirror drives.');

  part('icrf', 'Radio-wave antennas', 'heat', 4, '#b9713a', 'Radio waves at tens of megahertz heat the ions. Pairs of antennas reach in from above and below, close to the plasma.', [
    ['HAS antennas', 'Ports 3.5-U and 3.5-L', S.icrf], ['FAIT antennas', 'Ports 4.5-U and 4.5-L', S.icrf], ['Usual frequency', '38.47 MHz', S.icrf], ['Frequency range', '25 to 100 MHz', S.icrf], ['Longest plasmas, all heating', '54 min at 0.5 MW, 48 min at 1.2 MW', S.best], ['Antenna dimensions', null, u],
  ], 'The two antennas of a pair face each other across the midplane.', 'assumed');
  sheet('icrf', 'Antenna box', [['Distance to the plasma', 'Illustrative', a]], 'The box shields the back of the antenna.');
  sheet('icrf', 'Current straps', [['HAS', 'Two straps side by side', S.icrf], ['FAIT', 'Two straps one above the other', S.icrf], ['Size', 'Illustrative', a]], 'Alternating current in the straps launches the wave.');
  sheet('icrf', 'Faraday shield', [['Bars drawn', '15', a]], 'The bars let the wanted wave through and keep plasma off the straps.');
  sheet('icrf', 'Feed lines', [['Route', 'Through the upper and lower ports', S.icrf], ['Diameter drawn', '130 mm', a]], 'The lines bring the radio power from the hall.');

  const JOINS = [
    ['plasma', 'helical', 'The field of the two coils confines the plasma without contact.', S.law], ['plasma', 'divertor', 'Field lines from the plasma edge end on the tiles.', S.legs], ['plasma', 'vessel', 'The plasma stays clear of the wall, by about 2 cm at the closest point drawn.', d],
    ['divertor', 'vessel', 'The tiles are mounted on the flanks of the two grooves.', a], ['helical', 'vessel', 'The coils lie in the grooves of the vessel, with a gap for the thermal shield.', S.coils], ['helical', 'section', 'The opened length belongs to coil H1 and continues it at both ends.', a],
    ['helical', 'shell', 'Steel arms carry the coil force to the shell.', S.support], ['section', 'shell', 'The arms continue behind the opened length.', a],
    ['pfIV', 'shell', 'Steel plates at ten places hold each coil to the shell.', S.pf], ['pfIS', 'shell', 'Steel plates at ten places hold each coil to the shell.', S.pf], ['pfOV', 'shell', 'Steel plates at ten places hold each coil to the shell.', S.pf],
    ['ports', 'vessel', 'The ducts open into the vessel between the coils.', S.section], ['ports', 'shell', 'The ducts pass through openings in the shell without touching it.', S.section], ['ports', 'outerVessel', 'The ducts end at the cryostat wall.', S.section],
    ['posts', 'shell', 'The posts carry the shell and all coils.', S.support], ['posts', 'outerVessel', 'The feet stand on the base plate.', S.section],
    ['nbi', 'ports', 'Each injector ends at a port flange.', S.nbi], ['ech', 'ports', 'The waveguides enter through ports 2-O, 5.5-U and 1.5-U.', S.ech], ['icrf', 'ports', 'The feed lines enter through ports 3.5 and 4.5, above and below.', S.icrf],
    ['nbi', 'plasma', 'Neutral atoms cross the field and give their energy to the plasma.', S.nbi], ['ech', 'plasma', 'The beam is absorbed by the electrons.', S.ech], ['icrf', 'plasma', 'The wave crosses the narrow gap to the plasma edge.', S.icrf],
  ].map(([x, y, n, tag]) => { for (const p of PARTS) if ([x, y].includes(p.id)) p.connects.push(p.id === x ? y : x); return [x, y, n, [tag]]; });

  const ORDER = {
    section: { tag: a, steps: [
      { subs: ['Top cover'], say: 'Lift the cover on the side away from the plasma' }, { subs: ['Block H-O'], say: 'Move the outer block of 150 turns out' },
      { subs: ['Block H-M'], say: 'Move the middle block out' }, { subs: ['Block H-I'], say: 'Move the inner block out of the can' },
    ] },
  };
  const GLOSSARY = [
    ['Heliotron', 'A machine that confines plasma with continuous helical coils and plain ring coils. It needs no large current in the plasma.'],
    ['Stellarator', 'A machine whose coils alone twist the magnetic field. A heliotron is one kind of stellarator.'],
    ['Tokamak', 'A machine that twists its field with a large current in the plasma.'],
    ['Field period', 'A length of the machine that repeats. LHD has ten, so its shape repeats every 36°.'],
    ['Magnetic axis', 'The field line at the centre of the plasma, around which the others wind.'],
    ['Rotational transform', 'How many times a field line goes the short way round for each trip the long way round.'],
    ['Divertor', 'The surfaces that take the heat and particles leaving the plasma.'],
    ['Cryostat', 'A vacuum tank that keeps warm air away from cold parts.'],
    ['Triple product', 'Density times temperature times the time the plasma keeps its heat.'],
    ['Poloidal', 'Following the short way around the ring.'],
    ['Outboard', 'On the side away from the machine axis.'],
    ['Inboard', 'On the side towards the machine axis.'],
  ].map(([term, def]) => ({ id: term.toLowerCase().replace(/ /g, '-'), term, def, match: new RegExp('\\b' + term + 's?\\b', 'i') }));
  const NOT_DRAWN = [
    ['Thermal shields at 80 K', 'They fill the gaps between cold and warm parts and would hide the coils.', S.overview], ['Closed divertor with domes and pumps', 'It covered six of ten sections, on the inboard side. The drawing shows the open divertor.', S.div],
    ['Local island divertor', 'An insertable limiter at port 6-O, used in some campaigns.', S.ports], ['Current leads, helium pipes and coil joints', 'Their routes are not in the sources opened here.', S.guide],
    ['Diagnostics and pumps on the ports', 'The port drawings list dozens. The model shows plain flanges.', S.ports], ['The rest of the 95 cryostat ports', 'Only the ports of the plasma vessel are drawn.', S.overview], ['First wall panels', 'Panels cover the vessel wall. Their layout is not in the sources opened here.', S.vessel],
  ];
  const LAWSON = {
    lead: 'A power plant needs hot, dense plasma that keeps its heat. The chart combines the three in one number, the triple product.',
    t: [.1, 100], n: [1e18, 1e23],
    curve: { name: 'Ignition line, D-T', label: ['D-T ignition', 20, 2.2e22], what: 'Our own calculation. Lowest at 3.0 × 10²¹ near 14 keV', tag: d, points: [[4.6, 3.64e22], [5, 1.64e22], [6, 7.55e21], [7, 5.26e21], [8, 4.24e21], [10, 3.35e21], [12, 3.04e21], [14, 2.95e21], [17, 3.04e21], [20, 3.28e21], [25, 3.9e21], [30, 4.74e21], [40, 7.03e21], [50, 1.02e22], [70, 1.94e22], [100, 4.22e22]] },
    points: [
      { name: 'LHD', what: '2008, high triple product', t: .47, n: 5.2e19, tag: S.lawson, kind: 'own', at: [10, 4, 'start'] },
      { name: 'W7-X', what: '2017, stellarator', t: 3.5, n: 6.2e19, tag: S.lawson, kind: 'ref' },
      { name: 'JET', what: '1991, tokamak', t: 18.6, n: 6.1e20, tag: S.lawson, kind: 'ref', at: [-9, 4, 'end'] },
      { name: 'TFTR', what: '1995, tokamak', t: 43, n: 7.9e20, tag: S.lawson, kind: 'ref', at: [0, 16, 'middle'] },
    ],
    notes: [
      ['LHD: 5 × 10²⁰ m⁻³ × 0.47 keV × 0.22 s = 5.2 × 10¹⁹. The survey took the ion density from the electron density. It gives no shot number.', [S.lawson, S.lawson0]],
      ['This was a very dense and fairly cool plasma. The best temperatures of LHD come from other, much thinner plasmas, so they must not be combined with this point.', [S.best]],
    ],
  };
  const INSTALL = {
    machine: 'LHD', status: 'Reference only', rev: 'Study R1', date: '2026-12-24', config: 'LHD study model, axis at 3.60 m',
    note: 'The real coil has no removable length. This sheet shows how the winding is built up. Quantities count what is drawn. No installation procedure was found in the sources opened here.',
    gaps: { any: [['Fasteners', 'Size, grade, number and torque'], ['Lifting', 'Weight, lifting points and clearances'], ['Procedure', 'Approved sequence and acceptance criteria']], section: [['Cover weld', 'Weld procedure and inspection'], ['Insulation', 'Spacer layout and electrical test'], ['Procedure', 'Approved winding sequence and tolerances']] },
  };
  // The cryostat hides the machine from behind. H removes and returns it.
  const VESSEL_VIEW = { label: 'Outer cryostat', parts: ['outerVessel'] };
  const IDENTITY = {
    name: 'LHD', model: 'Large Helical Device', kind: 'Heliotron with superconducting coils', place: 'NIFS, Toki, Japan · 1998 to 2025',
    intro: 'Reference only. Two endless coils spiral around the plasma and twist the magnetic field. LHD needs no large plasma current, unlike a tokamak, and no set of separate bent coils, unlike W7-X. NIFS announced the end of the experiments in December 2025.',
    tags: [S.end, S.law, S.w7x], drawing: '-640 -330 1280 660',
    // The Sources window shows line only, so it holds every sentence about what the model is.
    line: 'This is a study model built from public sources. It is not NIFS engineering data. The helical coils follow the published winding law. The plasma surface is our own approximate trace for a magnetic axis at 3.60 m.',
    schematic: '',
  };
  // Figures at the top of the panel, read from the rows of the parts.
  const HEADLINE = [['helical', 'Coils', 'Helical coils'], ['helical', 'Field periods, m', 'Field periods'], ['plasma', 'Major radius, coil centre', 'Major radius'], ['helical', 'Field at the plasma', 'Magnetic field']]
    .map(([id, row, label]) => { const [, value, tag] = PARTS.find((p) => p.id === id).specs.find((r) => r[0] === row); return [label, value, tag]; });
  const EXAMPLE = { link: '#part=helical', button: 'See the two coils' };
  const RUN_LEAD = 'Follow the field from the coils to the plasma. The steps show what makes a heliotron different from W7-X and from a tokamak.';
  const RUN = [
    { title: 'Two endless coils', text: 'Only the magnets are shown. Each helical coil goes five times the short way round while it goes once the long way round, and then closes on itself.', go: 'machine', tags: [S.law], mode: 'full', hide: ['vessel', 'shell', 'ports', 'outerVessel', 'divertor', 'posts', 'nbi', 'ech', 'icrf', 'plasma', 'pfIV', 'pfIS', 'pfOV'] },
    { title: 'Add the plain rings', text: 'Three pairs of poloidal coils set the position of the plasma. They are flat circles. W7-X takes another way: 50 separate bent coils make its field.', go: 'machine', tags: [S.pf, S.w7x], mode: 'full', hide: ['vessel', 'shell', 'ports', 'outerVessel', 'divertor', 'posts', 'nbi', 'ech', 'icrf', 'plasma'] },
    { title: 'The plasma twists with the coils', text: 'Where a coil passes the outside of the ring, the plasma stands upright. Half a field period later, 18° on, it lies flat.', go: 'machine', tags: [S.law], mode: 'full', plasma: true, hide: ['vessel', 'shell', 'ports', 'outerVessel', 'divertor', 'posts', 'nbi', 'ech', 'icrf', 'pfIV', 'pfIS', 'pfOV'] },
    { title: 'See how it fits together', text: 'Cutaway opens the shell and the twisted vessel. The coils lie in two grooves outside the vessel wall.', go: 'machine', tags: [S.section], mode: 'cut', plasma: true },
    { title: 'What can come apart', text: 'In Explode the rings, shell and vessel move away. The two helical coils run around the whole ring as one piece each, so they stay in the centre.', go: 'machine', tags: [S.wind], mode: 'explode' },
    { title: 'Open the winding', text: 'One short length of coil H1 is opened. The cover, three blocks of 150 turns and the steel can move apart.', go: 'machine', tags: [S.coils, S.guide], mode: 'full', inspect: 'section', apart: true },
  ];
  const HELP = [
      ['What is special here', 'Follow the copper coil with your eye. It never ends: after one trip round the ring it meets itself again. The teal coil does the same, half a turn away.'],
      ['Cutaway', 'Removes the near vessel, shell and ports. The helical coils stay whole, because they are one piece each.'],
      ['Explode', 'Lifts away everything that can be separated. The two helical coils cannot be separated, so they stay in the centre.'],
      ['Where the numbers come from', 'Each value has a tag. S plus a number opens a source. Derived means our arithmetic. Assumed means a drawing choice. Awaiting means that no source gives it.'],
  ];
  root.MACHINE_DOCS = { IDENTITY, HEADLINE, EXAMPLE, RUN_LEAD, RUN, HELP, VESSEL_VIEW, SOURCES, GROUPS, PARTS, JOINS, ORDER, SUBMAP, SUBDOCS, GLOSSARY, NOT_DRAWN, LAWSON, INSTALL };
})(globalThis);
