import { describe, expect, it, jest } from '@jest/globals';
import { createDepartmentModel } from '../src/models/department.model.js';
import { createDoctorModel } from '../src/models/doctor.model.js';
import { createGalleryCategoryModel } from '../src/models/galleryCategory.model.js';
import { createHomeHighlightModel } from '../src/models/homeHighlight.model.js';

function createListConnection() {
  return {
    execute: jest.fn()
      .mockResolvedValueOnce([[]])
      .mockResolvedValueOnce([[{ total: 0 }]]),
  };
}

describe('homepage highlight model ordering', () => {
  it('returns newest highlights first with stable ordering for ties', async () => {
    const connection = {
      execute: jest.fn()
        .mockResolvedValueOnce([[{ id: 2 }]])
        .mockResolvedValueOnce([[{ total: 1 }]]),
    };
    const model = createHomeHighlightModel();

    await model.list(connection, { limit: 10, offset: 0, search: '' });

    expect(connection.execute.mock.calls[0][0]).toContain(
      'ORDER BY created_at DESC, id DESC',
    );
  });
});

describe('directory and category list ordering', () => {
  it('returns departments in alphabetical order before applying pagination', async () => {
    const departmentConnection = createListConnection();
    await createDepartmentModel().list(departmentConnection, {
      limit: 10,
      offset: 0,
      search: '',
    });

    expect(departmentConnection.execute.mock.calls[0][0]).toContain(
      'ORDER BY department ASC, id ASC LIMIT ? OFFSET ?',
    );
  });

  it('returns active public departments in alphabetical order before pagination', async () => {
    const connection = createListConnection();
    await createDepartmentModel().listActive(connection, { limit: 10, offset: 0 });

    expect(connection.execute.mock.calls[0][0]).toContain(
      'ORDER BY department ASC, id ASC LIMIT ? OFFSET ?',
    );
  });

  it('returns doctors in alphabetical order before applying pagination', async () => {
    const doctorConnection = createListConnection();
    await createDoctorModel().list(doctorConnection, {
      limit: 10,
      offset: 0,
      search: '',
    });

    expect(doctorConnection.execute.mock.calls[0][0]).toContain(
      'ORDER BY doctors.doctorname ASC, doctors.id ASC LIMIT ? OFFSET ?',
    );
  });

  it('returns gallery categories in ascending name order', async () => {
    const connection = createListConnection();

    await createGalleryCategoryModel().list(connection, {
      limit: 10,
      offset: 0,
      search: '',
    });

    expect(connection.execute.mock.calls[0][0]).toContain('ORDER BY name ASC, id ASC');
  });
});
