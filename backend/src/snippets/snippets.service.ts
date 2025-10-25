import { Injectable } from '@nestjs/common';

@Injectable()
export class SnippetsService {
  create(createSnippetDto) {
    return 'This action adds a new snippet';
  }

  findAll() {
    return `This action returns all snippets`;
  }

  findOne(id: number) {
    return `This action returns a #${id} snippet`;
  }

  update(id: number, updateSnippetDto) {
    return `This action updates a #${id} snippet`;
  }

  remove(id: number) {
    return `This action removes a #${id} snippet`;
  }
}
