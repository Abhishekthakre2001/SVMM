const roster = [
  ['Cardiac Physician', [
    ['DR. SUCHI SINGH', 'MBBS, MD, DM (CARDIO)'],
    ['DR. ACHYUT KHANDEKAR', 'MBBS, DNB (CARDIO)'],
    ['DR. DINESH SHARMA', 'NEUROVASCULAR AND INTERVENTIONAL RADIOLOGIST'],
  ]],
  ['Cardiac Surgery', [
    ['DR. SWAPNIL DESHPANDE', 'MBBS, MCH (CARDIOVASCULAR & THORACIC)'],
    ['DR. SAMIT PATHAK', 'MBBS, MS, MCH (CARDIOVASCULAR & THORACIC)'],
  ]],
  ['Pediatric Cardiac Physician', [
    ['DR. MANISH CHOKHANDRE', 'MBBS, MD, FCPS (PEDIATRIC CARDIOLOGIST)'],
    ['DR. PRAMOD AMBATKAR', 'MBBS, MD (PEDIATRIC CARDIOLOGIST)'],
  ]],
  ['Pediatric Cardiac Surgery', [
    ['DR. SANDEEP KHANZODE', 'MBBS, MCH (CARDIAC THORACIC & VASCULAR SURGERY)'],
  ]],
  ['Orthopedics', [
    ['DR. ABHIJIT FULADI', 'MBBS, D. ORTHO, DNB (ORTHO)'],
    ['DR. SIDDHARTH JAIN', 'MBBS, MS (ORTHO - SPORTS INJURY)'],
    ['DR. TANAY NAHATKAR', 'MBBS, MS (ORTHO)'],
  ]],
  ['Gynecology & Obstetrics', [
    ['DR. MEGHA THAKARE', 'MBBS, DGO'],
    ['DR. SHILPA GHANMODE', 'MBBS, MS'],
  ]],
  ['Ophthalmology', [
    ['DR. SONALI FULADI', 'MBBS, DOMS (OPHTHALMOLOGY)'],
    ['DR. SUVARNA BALANKHE', 'MBBS, DNB, FPOS'],
    ['DR. KAVITA DANDRA', 'MBBS, DNB, DOMS, MNAMS, FCMS'],
    ['DR. SOPAN GUPTE', 'MBBS, DNB, FICO (UK), FVRS'],
  ]],
  ['General Medicine', [
    ['DR. SHAILESH LUTE', 'MBBS, MD (MEDICINE)'],
    ['DR. RITESH VISHWAKARMA', 'MBBS, MD (MEDICINE)'],
    ['DR. RUPALI IRATWAR', 'MBBS, PGDD (DIABETES)'],
  ]],
  ['Intensive Care & Critical Care', [['DR. SHAILESH LUTE', 'MBBS, MD']]],
  ['General Surgery', [
    ['DR. DILIP GUPTA', 'MBBS, MS (GENERAL SURGERY)'],
    ['DR. SANJAY DAKHORE', 'MBBS, MS (GENERAL SURGERY)'],
  ]],
  ['Laparoscopic Surgery', [
    ['DR. HEMANT BHANARKAR', 'MBBS, MS'],
    ['DR. SACHIN RAHANGDALE', 'MBBS, MS, FICS'],
  ]],
  ['Surgical Oncology', [['DR. HARISH KELA', 'MBBS, MS, MCH (SURGICAL ONCOLOGY)']]],
  ['Urology', [['DR. SUSHANT DEOLE', 'MBBS, MS, MCH (UROLOGY)']]],
  ['Neurology', [['DR. NILIMA BHALERAO', 'MBBS, MD, DM (NEURO PHYSICIAN)']]],
  ['Neurosurgery', [['DR. AKSHAY PATIL', 'MBBS, MS, MCH (NEUROSURGERY)']]],
  ['Plastic Surgery', [['DR. PRANAM SADAWARTE', 'MBBS, MS, MCH']]],
  ['Pediatrics', [
    ['DR. KALYANI KADU', 'MBBS, MD (PEDIATRICS)'],
    ['DR. NIRAVKUMAR PATEL', 'MBBS, DCH (PEDIATRICS), DNB (PEDIATRICS)'],
  ]],
  ['Pediatric Surgery', [['DR. TUSHAR THAKRE', 'MBBS, MS, MCH (PEDIATRIC SURGERY)']]],
  ['ENT', [['DR. SUSHIL MESHRAM', 'MBBS, DORL, DNB (ENT)']]],
  ['Nephrology', [['DR. MOHIT KURUNDWADKAR', 'MBBS, MD (GENERAL MEDICINE), DNB (NEPHROLOGY)']]],
  ['Psychiatry', [['DR. SURBHI BORKAR', 'MBBS, MD']]],
  ['Dermatology', [
    ['DR. ANAGHA KALKOTWAR', 'MBBS, DNB (SKIN & DERMATOLOGY), DDV, FCPS'],
    ['DR. JAYANT BADKAS', 'MBBS, MD, DVS'],
    ['DR. SHRADDHA MAHALLE', 'MBBS, DDV'],
  ]],
  ['Dental', [
    ['DR. AKSHAY MULMULE', 'BDS'],
    ['DR. GAURAV MANDLEKAR', 'BDS'],
    ['DR. ALAGUSINDHU KASIRAJAN', 'BDS, MDS (ORTHODONTICS)'],
    ['DR. MAMTA TALEKAR', 'BDS'],
  ]],
  ['Diabetology', [['DR. RUPALI IRATWAR', 'MBBS, PGDD (DIABETES)']]],
  ['Radiology', [
    ['DR. PRASHANT ONKAR', 'MBBS, MD'],
    ['DR. AMOL CHITNIS', 'MBBS, MD'],
    ['DR. PRASHANT SHENDE', 'MBBS, DMRE'],
  ]],
  ['Pathology', [['DR. NANDINI MOGHE', 'MBBS, MD (PATHOLOGY)']]],
  ['Anesthesiology', [
    ['DR. VINAY KULKARNI', 'MBBS, MD (ANESTHESIA)'],
    ['DR. SHRIKANT BOBADE', 'MBBS, MD (ANESTHESIA)'],
  ]],
  ['Gastroenterology', [
    ['DR. SUDHIR TOMEY', 'MBBS, MS, MCH (GASTRO)'],
    ['DR. DHANANJAY KANE', 'MBBS, MS, FICS'],
    ['DR. VINEET GUPTA', 'MBBS, MD, DM (GASTRO)'],
  ]],
  ['Physiotherapy', [
    ['DR. MAHESH WADVE', 'MPT (PHYSIOTHERAPY)'],
    ['DR. SAGAR DESHPANDE', 'BPT, MPTH, MSR'],
  ]],
  ['Diet & Nutrition', [['DT. AMISHA TAKOTE', 'M.SC., CDE']]],
  ['Yoga Therapy', [['MISS. SWATI JAGTAP', 'YIT, B.SC., M.SC. (YOGA THERAPY)']]],
];

export async function up(connection) {
  for (const [name, doctors] of roster) {
    await connection.execute(
      'INSERT INTO departments (department) VALUES (?) ON DUPLICATE KEY UPDATE department = VALUES(department)',
      [name],
    );
    const [rows] = await connection.execute(
      'SELECT id FROM departments WHERE department = ? LIMIT 1',
      [name],
    );
    const departmentId = rows[0].id;
    for (const [doctorname, degree] of doctors) {
      await connection.execute(
        `INSERT INTO doctors (department_id, doctorname, degree)
         SELECT ?, ?, ? WHERE NOT EXISTS (
           SELECT 1 FROM doctors
           WHERE department_id = ? AND doctorname = ? AND degree = ?
         )`,
        [departmentId, doctorname, degree, departmentId, doctorname, degree],
      );
    }
  }
}
